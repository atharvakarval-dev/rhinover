import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Contact } from '../../contacts/entities/contact.entity';
import { Company } from '../../companies/entities/company.entity';
import { Deal } from '../../deals/entities/deal.entity';
import { Pipeline } from '../../pipelines/entities/pipeline.entity';
import { Stage } from '../../pipelines/entities/stage.entity';
import { User } from '../../users/entities/user.entity';
import { OrganizationUser } from '../../organizations/entities/organization-user.entity';
import { Activity } from '../../activites/entities/activity.entity';
import { ActivityService } from '../../activites/activity.service';
import { ActionType } from '../../activites/enums/action-type.enum';
import { TrackableType } from '../../activites/enums/trackable-type.enum';
import { NotificationService } from '../../notifications/notification.service';
import { CalendlyWebhookDto } from './dto/calendly-webhook.dto';
import {
  ContactStatus,
  DealStageName,
  LeadSource,
} from 'src/common/enums/crm.enum';

/** Normalized invitee info extracted from a Calendly payload. */
interface CalendlyInvitee {
  email: string;
  firstName: string;
  lastName: string;
  companyName: string;
  meetingName: string;
  eventUri: string | null;
  startTime: Date | null;
  source: string;
  campaign: string;
}

interface CalendlyWebhookData {
  email?: string;
  first_name?: string;
  last_name?: string;
  name?: string;
  invitee?: CalendlyWebhookData;
  scheduled_event?: CalendlyWebhookData;
  event_type?: CalendlyWebhookData;
  questions_and_responses?: unknown;
  tracking?: { utm_source?: string; utm_campaign?: string };
  start_time?: string;
  uri?: string;
}

/**
 * Calendly webhook processing.
 *
 * Pipeline (per booking):
 *   resolve owner (the user whose Calendly PAT is connected)
 *   -> dedupe by scheduled-event URI
 *   -> match company by invitee email domain, else by name, else create
 *   -> find or create the contact (duplicates guarded by unique index)
 *   -> roll up engagement (latest/original source, sales activity date)
 *   -> create a deal at the "Intro Scheduled" stage
 *   -> log meeting activities on contact + deal
 *   -> notify the deal owner
 *
 * This service never relies on request-scoped auth context (CLS): the
 * webhook is unauthenticated traffic, so every write carries explicit
 * organizationId / ownerId.
 */
@Injectable()
export class CalendlyService {
  private readonly logger = new Logger(CalendlyService.name);

  constructor(
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly activityService: ActivityService,
    private readonly notificationService: NotificationService,
  ) {}

  async handleWebhook(payload: CalendlyWebhookDto) {
    this.logger.log('Received Calendly webhook');

    const rawInvitee = this.extractInvitee(payload);
    if (!rawInvitee.email) {
      return {
        success: false,
        message: 'No invitee email found in webhook payload.',
      };
    }
    const invitee = { ...rawInvitee, email: rawInvitee.email };

    const owner = await this.resolveOwner();
    if (!owner) {
      // Business-level no-op: respond 200 so Calendly stops retrying,
      // and surface a configuration warning.
      return {
        success: false,
        message:
          'No organization with a connected Calendly PAT (or multiple connected) — connect exactly one PAT in Settings → Integrations.',
      };
    }
    const { user: ownerUser, organizationId } = owner;

    // 1. Idempotency: skip if this scheduled event was already processed.
    if (invitee.eventUri) {
      const alreadyProcessed = await this.wasEventProcessed(
        invitee.eventUri,
        organizationId,
      );
      if (alreadyProcessed) {
        this.logger.log(
          `Calendly event ${invitee.eventUri} already processed — skipping.`,
        );
        return {
          success: true,
          message: 'Webhook already processed.',
          data: {},
        };
      }
    }

    // 2. Find or create the company.
    const company = await this.resolveCompany(
      invitee,
      organizationId,
      ownerUser.id,
    );

    // 3. Find or create the contact + roll up engagement.
    const contact = await this.resolveContact(
      invitee,
      company,
      organizationId,
      ownerUser.id,
    );

    // 4. Create the deal at "Intro Scheduled".
    const deal = await this.createIntroDeal(
      invitee,
      company,
      contact,
      organizationId,
      ownerUser.id,
    );

    // 5. Log meeting activities.
    const activityParams = {
      eventUri: invitee.eventUri,
      meetingName: invitee.meetingName,
      startTime: invitee.startTime,
      dealId: deal?.id ?? null,
    };
    await this.activityService.create({
      organizationId,
      trackableId: contact.id,
      trackableType: TrackableType.CONTACT,
      action: ActionType.MEETING,
      parameters: activityParams,
      source: LeadSource.CALENDLY,
      campaign: invitee.campaign,
      ownerId: ownerUser.id,
    });
    if (deal) {
      await this.activityService.create({
        organizationId,
        trackableId: deal.id,
        trackableType: TrackableType.DEAL,
        action: ActionType.MEETING,
        parameters: { ...activityParams, contactId: contact.id },
        source: LeadSource.CALENDLY,
        campaign: invitee.campaign,
        ownerId: ownerUser.id,
      });
    }

    // 6. Notify the owner.
    const contactName = [contact.firstName, contact.lastName]
      .filter(Boolean)
      .join(' ');
    await this.notificationService.create({
      organizationId,
      userId: ownerUser.id,
      title: 'New intro meeting booked',
      message: `${contactName} (${company?.name || 'Unknown Company'}) booked "${invitee.meetingName}" via Calendly.`,
      type: 'calendly.booking',
      meta: {
        contactId: contact.id,
        companyId: company?.id ?? null,
        dealId: deal?.id ?? null,
        eventUri: invitee.eventUri,
      },
    });

    return {
      success: true,
      message: 'Webhook processed successfully.',
      data: {
        contactId: contact.id,
        companyId: company?.id ?? null,
        dealId: deal?.id ?? null,
        ownerId: ownerUser.id,
      },
    };
  }

  // --- Payload extraction -------------------------------------------------

  private extractInvitee(
    payload: CalendlyWebhookDto,
  ): Omit<CalendlyInvitee, 'email'> & { email: string | null } {
    // Calendly v2 sends invitee fields at payload root; older/other shapes
    // may nest them under payload.invitee. Support both.
    const rawPayload = payload.payload;
    const p: CalendlyWebhookData =
      rawPayload && typeof rawPayload === 'object'
        ? (rawPayload as CalendlyWebhookData)
        : (payload as CalendlyWebhookData);
    const root: CalendlyWebhookData = p.invitee ? { ...p.invitee } : p;

    const email: string | null = root?.email || root?.invitee?.email || null;

    let firstName: string = root?.first_name || root?.invitee?.first_name || '';
    let lastName: string = root?.last_name || root?.invitee?.last_name || '';
    const fullName: string = root?.name || root?.invitee?.name || '';
    if ((!firstName || !lastName) && fullName) {
      const parts = fullName.trim().split(/\s+/);
      if (!firstName) firstName = parts[0] || 'Unknown';
      if (!lastName) lastName = parts.slice(1).join(' ') || '';
    }

    // questions_and_responses may be an array [{question, answer}] (v2)
    // or a plain object keyed by question (legacy handling).
    const responses = parseQuestionResponses(root?.questions_and_responses);
    const companyAnswer =
      responses.find((r) => /company/i.test(r.question || ''))?.answer || '';
    const meetingName: string =
      root?.scheduled_event?.name || root?.event_type?.name || 'Intro Meeting';
    const eventUri: string | null =
      root?.scheduled_event?.uri || root?.invitee?.scheduled_event?.uri || null;
    const startTime: Date | null = root?.scheduled_event?.start_time
      ? new Date(root.scheduled_event.start_time)
      : null;

    const source: string = root?.tracking?.utm_source || LeadSource.CALENDLY;
    const campaign: string = root?.tracking?.utm_campaign || 'Inbound Booking';

    return {
      email,
      firstName: firstName || 'Unknown',
      lastName,
      companyName: companyAnswer,
      meetingName,
      eventUri,
      startTime,
      source,
      campaign,
    };
  }

  // --- Owner resolution -----------------------------------------------------

  /**
   * The webhook carries no identity, so the owner is resolved as the single
   * user across all organizations whose Calendly PAT is connected in
   * Settings → Integrations. Zero or multiple PATs are treated as a
   * configuration error rather than silently attributing data.
   */
  private async resolveOwner(): Promise<{
    user: User;
    organizationId: number;
  } | null> {
    const rows = await this.organizationUserRepository
      .createQueryBuilder('organizationUser')
      .innerJoinAndSelect('organizationUser.user', 'user')
      .where("user.calendlyPat IS NOT NULL AND TRIM(user.calendlyPat) <> ''")
      .getMany();

    const candidates = rows.filter((row) => row.user && row.user.calendlyPat);
    if (candidates.length === 0) return null;

    const orgIds = new Set(candidates.map((c) => c.organizationId));
    if (orgIds.size > 1) {
      this.logger.warn(
        `Multiple organizations have a connected Calendly PAT (${[...orgIds].join(', ')}); cannot disambiguate.`,
      );
      return null;
    }

    const usersInOrg = new Map<number, User>();
    for (const c of candidates) {
      usersInOrg.set(c.userId, c.user);
    }
    if (usersInOrg.size > 1) {
      this.logger.warn(
        'Multiple users in the same organization have a connected Calendly PAT; cannot disambiguate.',
      );
      return null;
    }

    const user = [...usersInOrg.values()][0];
    return { user, organizationId: candidates[0].organizationId };
  }

  // --- Idempotency ----------------------------------------------------------

  private async wasEventProcessed(
    eventUri: string,
    organizationId: number,
  ): Promise<boolean> {
    const existing = await this.activityRepository
      .createQueryBuilder('activity')
      .where('activity.organizationId = :organizationId', { organizationId })
      .andWhere("activity.parameters ->> 'eventUri' = :eventUri", { eventUri })
      .getOne();
    return Boolean(existing);
  }

  // --- Company matching -----------------------------------------------------

  private async resolveCompany(
    invitee: CalendlyInvitee,
    organizationId: number,
    ownerId: number,
  ): Promise<Company> {
    const emailDomain = this.extractEmailDomain(invitee.email);

    // 1. Match by email domain (the spec's canonical matching strategy).
    //    Compare normalized: lowercase and without a leading 'www.' so
    //    manually-entered domains still match.
    if (emailDomain) {
      const byDomain = await this.companyRepository
        .createQueryBuilder('company')
        .where('company.organizationId = :organizationId', { organizationId })
        .andWhere("LOWER(REPLACE(company.domain, 'www.', '')) = :domain", {
          domain: emailDomain,
        })
        .getOne();
      if (byDomain) return byDomain;
    }

    // 2. Match by company name provided in the booking form.
    if (invitee.companyName) {
      const byName = await this.companyRepository
        .createQueryBuilder('company')
        .where('company.organizationId = :organizationId', { organizationId })
        .andWhere('LOWER(company.name) = LOWER(:name)', {
          name: invitee.companyName,
        })
        .getOne();
      if (byName) return byName;
    }

    // 3. Create a new company.
    const name =
      invitee.companyName ||
      this.prettifyDomain(emailDomain) ||
      'Unknown Company';
    const company = this.companyRepository.create({
      name,
      domain: emailDomain || '',
      ownerId,
      organizationId,
    });
    return this.companyRepository.save(company);
  }

  // --- Contact resolution ----------------------------------------------------

  private async resolveContact(
    invitee: CalendlyInvitee,
    company: Company,
    organizationId: number,
    ownerId: number,
  ): Promise<Contact> {
    let contact = await this.contactRepository
      .createQueryBuilder('contact')
      .where('contact.organizationId = :organizationId', { organizationId })
      .andWhere('LOWER(contact.email) = LOWER(:email)', {
        email: invitee.email,
      })
      .getOne();

    if (!contact) {
      contact = this.contactRepository.create({
        email: invitee.email,
        firstName: invitee.firstName,
        lastName: invitee.lastName || '',
        companyName: company.name,
        companyId: company.id,
        ownerId,
        organizationId,
        originalSource: invitee.source,
        firstTouchCampaign: invitee.campaign,
        latestSource: invitee.source,
        latestTouchCampaign: invitee.campaign,
        contactStatus: ContactStatus.INTRO_SCHEDULED,
      });
    } else {
      // Attribution: original source is set once; latest is refreshed.
      contact.latestSource = invitee.source;
      contact.latestTouchCampaign = invitee.campaign;
      if (!contact.originalSource) {
        contact.originalSource = invitee.source;
        contact.firstTouchCampaign = invitee.campaign;
      }
      // A booked meeting upgrades a brand-new lead's status.
      if (
        !contact.contactStatus ||
        contact.contactStatus === String(ContactStatus.NEW)
      ) {
        contact.contactStatus = ContactStatus.INTRO_SCHEDULED;
      }
    }

    contact.lastSalesActivityDate = new Date();
    if (contact.companyId !== company.id) {
      contact.companyId = company.id;
      contact.companyName = company.name;
    }

    return this.contactRepository.save(contact);
  }

  // --- Deal creation -----------------------------------------------------------

  private async createIntroDeal(
    invitee: CalendlyInvitee,
    company: Company | null,
    contact: Contact,
    organizationId: number,
    ownerId: number,
  ): Promise<Deal | null> {
    const pipeline = await this.pipelineRepository.findOne({
      where: { organizationId },
      order: { id: 'ASC' },
    });
    if (!pipeline) {
      this.logger.warn(
        `Organization ${organizationId} has no pipeline; skipping deal creation.`,
      );
      return null;
    }

    const stages = await this.stageRepository.find({
      where: { pipelineId: pipeline.id },
      order: { sequenceNo: 'ASC' },
    });
    const introStage =
      stages.find(
        (stage) => stage.name === String(DealStageName.INTRO_SCHEDULED),
      ) ||
      stages[0] ||
      null;
    if (!introStage) {
      this.logger.warn(
        `Pipeline ${pipeline.id} has no stages; skipping deal creation.`,
      );
      return null;
    }

    const contactName = [contact.firstName, contact.lastName]
      .filter(Boolean)
      .join(' ');
    const deal = this.dealRepository.create({
      name: `${company?.name || contactName} — Intro Call`,
      organizationId,
      pipelineId: pipeline.id,
      stageId: introStage.id,
      ownerId,
      nextStep: 'Run intro meeting',
      nextStepDate: invitee.startTime ?? undefined,
      dealCompanies: company ? [{ companyId: company.id }] : [],
      dealContacts: [{ contactId: contact.id, isPrimary: true }],
    });
    return this.dealRepository.save(deal);
  }

  // --- Helpers -------------------------------------------------------------------

  private extractEmailDomain(email: string | null): string | null {
    if (!email || !email.includes('@')) return null;
    const rawDomain = email.split('@')[1].trim().toLowerCase();
    if (!rawDomain) return null;
    // Treat common personal providers as non-corporate: still returns the
    // domain so company matching stays deterministic; organizations can
    // merge companies manually later.
    return this.normalizeDomain(rawDomain);
  }

  private normalizeDomain(raw: string): string {
    return raw
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .split('?')[0];
  }

  private prettifyDomain(domain: string | null): string | null {
    if (!domain) return null;
    const label = domain.split('.')[0];
    if (!label) return null;
    return label.charAt(0).toUpperCase() + label.slice(1);
  }
}

function parseQuestionResponses(
  value: unknown,
): Array<{ question: string; answer?: string }> {
  if (Array.isArray(value)) {
    const entries: unknown[] = value;
    const responses: Array<{ question: string; answer?: string }> = [];
    for (const entry of entries) {
      if (!isRecord(entry) || typeof entry.question !== 'string') continue;
      responses.push({
        question: entry.question,
        ...(typeof entry.answer === 'string' ? { answer: entry.answer } : {}),
      });
    }
    return responses;
  }

  if (!isRecord(value)) return [];

  return Object.entries(value).flatMap(([question, answer]) =>
    typeof answer === 'string' ? [{ question, answer }] : [],
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
