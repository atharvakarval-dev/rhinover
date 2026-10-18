import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { randomBytes } from 'crypto';

import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { SdkApiKey } from './entities/sdk-api-key.entity';
import { SubmitDealDto } from './dto/sdk-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Lead } from '../leads/entities/lead.entity';
import { User } from '../users/entities/user.entity';
import { LeadStatus, LeadTemperature } from '../leads/enums/lead-status.enum';
import { TerritoryService } from '../territories/territory.service';
import { SlaService } from '../sla/sla.service';
import { SlaStatus } from '../sla/enums/sla-status.enum';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { NotificationService } from '../notifications/notification.service';
import { WebVisitor } from './entities/web-visitor.entity';
import { WebEvent } from './entities/web-event.entity';
import { WebTrackingConfig } from './entities/web-tracking-config.entity';
import { TrackEventsDto } from './dto/track-events.dto';
import { VisitorJourneyResponseDto } from './dto/visitor-journey.response.dto';
import { getTrackerScriptSource } from './tracker-script';

interface SdkTenantContext {
  organizationId: number;
  pipelineId?: number;
}

const DEFAULT_FLOW = [
  {
    key: 'firstName',
    label: 'What is your name?',
    type: 'text',
    required: true,
  },
  { key: 'email', label: 'What is your email?', type: 'email', required: true },
  {
    key: 'phone',
    label: 'What is your phone number?',
    type: 'tel',
    required: false,
  },
  {
    key: 'requirement',
    label: 'How can we help you?',
    type: 'textarea',
    required: false,
  },
];

function parseName(fullName: string) {
  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.length ? rest.at(-1) : undefined };
}

@Injectable()
export class SdkService {
  private readonly logger = new Logger(SdkService.name);
  private readonly rateCounters = new Map<number, { count: number; resetAt: number }>();

  constructor(
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    @InjectRepository(SdkApiKey)
    private readonly sdkApiKeyRepository: Repository<SdkApiKey>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(WebVisitor)
    private readonly webVisitorRepository: Repository<WebVisitor>,
    @InjectRepository(WebEvent)
    private readonly webEventRepository: Repository<WebEvent>,
    @InjectRepository(WebTrackingConfig)
    private readonly webTrackingConfigRepository: Repository<WebTrackingConfig>,
    private readonly territoryService: TerritoryService,
    private readonly slaService: SlaService,
    private readonly whatsAppService: WhatsAppService,
    private readonly notificationService: NotificationService,
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
  ) {}

  async generateApiKey(pipelineId?: number) {
    const { id: userId, organizationId } = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    );
    const apiKey = `rsk_${userId}_${organizationId}_${randomBytes(16).toString('hex')}`;
    const record = this.sdkApiKeyRepository.create({
      apiKey,
      organizationId,
      pipelineId,
      isActive: true,
    });
    await this.sdkApiKeyRepository.save(record);
    return { apiKey };
  }

  async getApiKeys() {
    const { organizationId, id: userId } = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    );
    let keys = await this.sdkApiKeyRepository.find({
      where: { organizationId, isActive: true },
      order: { createdAt: 'DESC' },
    });

    if (!keys || keys.length === 0) {
      const apiKey = `rsk_${userId}_${organizationId}_${randomBytes(16).toString('hex')}`;
      const record = this.sdkApiKeyRepository.create({
        apiKey,
        organizationId,
        isActive: true,
      });
      await this.sdkApiKeyRepository.save(record);
      keys = [record];
    }

    return keys;
  }

  getConfig() {
    return { flow: DEFAULT_FLOW };
  }

  async submitDeal(submitDealParams: SubmitDealDto) {
    const { organizationId, pipelineId } = this.cls.get<SdkTenantContext>(
      Auth.SDK_TENANT,
    );
    const pipeline = await this.pipelineRepository.findOne({
      where: pipelineId
        ? { id: pipelineId, organizationId }
        : { organizationId },
      relations: ['stages'],
      order: { createdAt: 'ASC' },
    });
    if (!pipeline)
      throw new NotFoundException('No pipeline found for this organization.');
    pipeline.stages = (pipeline.stages ?? []).sort(
      (currentStage, nextStage) =>
        currentStage.sequenceNo - nextStage.sequenceNo,
    );
    const firstStage = pipeline.stages?.[0];
    if (!firstStage) {
      throw new NotFoundException('No active stages found in pipeline.');
    }

    // 1. Intelligent owner routing (Territory / Round-Robin)
    let assignedOwnerId: number | null = null;
    try {
      const routeResult = await this.territoryService.routeLead(
        { country: undefined, territory: undefined },
        organizationId,
      );
      if (routeResult?.ownerId) {
        assignedOwnerId = routeResult.ownerId;
      }
    } catch {
      // Fallback if territories aren't configured
    }

    if (!assignedOwnerId) {
      const orgUsers = await this.organizationUserRepository.find({
        where: { organizationId },
        order: { id: 'ASC' },
      });
      if (orgUsers.length > 0) {
        // Round-robin selection based on timestamp
        const index = Math.floor(Math.random() * orgUsers.length);
        assignedOwnerId = orgUsers[index].userId;
      } else {
        // Fallback: pick any user in the system to satisfy not-null constraint on contact owner_id
        const fallbackUser = await this.dataSource.getRepository(User).findOne({
          order: { id: 'ASC' },
        });
        if (fallbackUser) {
          assignedOwnerId = fallbackUser.id;
        }
      }
    }

    const { firstName, lastName } = parseName(submitDealParams.firstName);
    const requirementSnippet = (submitDealParams.requirement || 'Web Inquiry').trim().slice(0, 60);

    let createdDealId: number | null = null;
    let createdLeadId: number | null = null;
    let dueAtTime: Date | null = null;

    // 2. Transactional persistence: Contact + Lead + Deal + DealContact + SLA
    await this.dataSource.transaction(async (manager) => {
      let contact = await manager.findOne(Contact, {
        where: { email: submitDealParams.email, organizationId },
      });

      if (!contact) {
        contact = manager.create(Contact, {
          firstName,
          lastName,
          email: submitDealParams.email,
          contactNumber: submitDealParams.phone,
          organizationId,
          ownerId: assignedOwnerId ?? undefined,
        });
        await manager.save(contact);
      }

      // Create linked Lead to feed Speed-to-Lead tracking
      const lead = manager.create(Lead, {
        leadName: submitDealParams.firstName,
        firstName,
        lastName,
        email: submitDealParams.email,
        contactNumber: submitDealParams.phone,
        source: 'MAGNET_SDK',
        organizationId,
        ownerId: assignedOwnerId,
        status: LeadStatus.NEW,
        leadTemperature: LeadTemperature.HOT,
        converted: true,
      });
      await manager.save(lead);
      createdLeadId = lead.id;

      // Attach organization SLA policy to lead
      await this.slaService.applyPolicyToLead(lead, manager);
      dueAtTime = lead.slaDueAt;

      // Compute stage dwell SLA if initial stage has limit
      const stageEnteredAt = new Date();
      let stageDwellDueAt: Date | null = null;
      let stageDwellStatus = SlaStatus.NOT_APPLICABLE;
      if (firstStage.maxDwellHours && firstStage.maxDwellHours > 0) {
        stageDwellDueAt = new Date(
          stageEnteredAt.getTime() + firstStage.maxDwellHours * 3600 * 1000,
        );
        stageDwellStatus = SlaStatus.PENDING;
      }

      // Create Deal with synchronized SLA tracking
      const deal = manager.create(Deal, {
        name: `${submitDealParams.firstName} — ${requirementSnippet}`,
        organizationId,
        pipelineId: pipeline.id,
        stageId: firstStage.id,
        ownerId: assignedOwnerId ?? undefined,
        source: 'MAGNET_SDK',
        priority: 'high',
        slaPolicyId: lead.slaPolicyId,
        slaDueAt: lead.slaDueAt,
        slaStatus: lead.slaStatus || SlaStatus.PENDING,
        stageEnteredAt,
        stageDwellDueAt,
        stageDwellStatus,
      });
      await manager.save(deal);
      createdDealId = deal.id;

      // Connect Lead to Deal
      lead.convertedDealId = deal.id;
      lead.convertedContactId = contact.id;
      await manager.save(lead);

      await manager.save(
        manager.create(DealContact, {
          dealId: deal.id,
          contactId: contact.id,
          isPrimary: true,
        }),
      );
    });

    // 2.5 Link Pre-Conversion Web Journey (Safely, in isolated try-catch)
    if (submitDealParams.visitorId && createdLeadId) {
      try {
        const visitor = await this.webVisitorRepository.findOne({
          where: { organizationId, visitorId: submitDealParams.visitorId },
        });

        if (visitor) {
          visitor.leadId = createdLeadId;
          visitor.lastSeenAt = new Date();
          await this.webVisitorRepository.save(visitor);

          // Connect all prior anonymous events of this visitor to this new lead
          await this.webEventRepository.update(
            { organizationId, visitorId: submitDealParams.visitorId, leadId: IsNull() },
            { leadId: createdLeadId },
          );

          this.logger.log(
            `Successfully associated web visitor ${submitDealParams.visitorId} to Lead #${createdLeadId}`,
          );
        }

        // Record the conversion form submission event
        const conversionEvent = this.webEventRepository.create({
          organizationId,
          visitorId: submitDealParams.visitorId,
          sessionId: submitDealParams.sessionId,
          leadId: createdLeadId,
          eventType: 'form_submit',
          path: '/sdk/deals',
          title: 'MagnetSDK Deal Submission',
          metadata: {
            leadId: createdLeadId,
            dealId: createdDealId,
            requirement: requirementSnippet,
          },
          occurredAt: new Date(),
        });
        await this.webEventRepository.save(conversionEvent);
      } catch (trackErr: any) {
        // Requirement 10: Tracking failures must NEVER block lead creation or SLA processing
        this.logger.warn(
          `Pre-conversion web journey association failed for Lead #${createdLeadId}: ${trackErr?.message || trackErr}`,
        );
      }
    }

    // 3. Post-transaction async triggers (Rep Notification + Instant WhatsApp Warm Touch)
    const dueLabel = dueAtTime
      ? new Date(dueAtTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'shortly';

    if (assignedOwnerId && createdDealId) {
      try {
        await this.notificationService.create({
          organizationId,
          userId: assignedOwnerId,
          title: `⚡ Speed-to-Lead: ${submitDealParams.firstName}`,
          message: `New inquiry from MagnetSDK! Need: "${requirementSnippet}". Response SLA due by ${dueLabel}.`,
          type: 'DEAL_ASSIGNED',
          meta: { dealId: createdDealId, link: `/deals/${createdDealId}` },
        });
      } catch (err: any) {
        this.logger.warn(`Failed to dispatch deal assignment notification: ${err?.message || err}`);
      }
    }

    // 4. Automated WhatsApp Welcome Greeting (using customizable inbound template)
    if (submitDealParams.phone) {
      try {
        const autoReply = await this.whatsAppService.getInboundAutoReply(
          organizationId,
          {
            firstName,
            lastName,
            fullName: submitDealParams.firstName,
            requirement: requirementSnippet,
            dealName: `${submitDealParams.firstName} — ${requirementSnippet}`,
            slaMinutes: dueLabel,
          },
        );

        if (autoReply?.enabled) {
          await this.whatsAppService.sendSystemMessage({
            organizationId,
            toNumber: submitDealParams.phone,
            body: autoReply.body,
            leadId: createdLeadId ?? undefined,
            dealId: createdDealId ?? undefined,
          });
        }
      } catch (err: any) {
        this.logger.warn(`Automated WhatsApp greeting failed: ${err?.message || err}`);
      }
    }

    return {
      message: 'Deal has been submitted successfully.',
      dealId: createdDealId,
      leadId: createdLeadId,
    };
  }

  // ==================== PRE-CONVERSION WEB JOURNEY TRACKING ====================

  private checkRateLimit(organizationId: number, maxPerMinute = 600): boolean {
    const now = Date.now();
    const bucket = this.rateCounters.get(organizationId);
    if (!bucket || now > bucket.resetAt) {
      this.rateCounters.set(organizationId, { count: 1, resetAt: now + 60000 });
      return true;
    }
    if (bucket.count >= maxPerMinute) {
      return false;
    }
    bucket.count++;
    return true;
  }

  async trackEvents(body: TrackEventsDto): Promise<{ success: boolean; processed: number }> {
    const { organizationId } = this.cls.get<SdkTenantContext>(Auth.SDK_TENANT);

    // 1. Tenant-level Enablement & Rate Limiting Check
    const config = await this.webTrackingConfigRepository.findOne({
      where: { organizationId },
    });
    if (config && !config.isEnabled) {
      return { success: true, processed: 0 };
    }

    const maxRate = config?.rateLimitPerMinute ?? 600;
    if (!this.checkRateLimit(organizationId, maxRate)) {
      throw new HttpException(
        'Rate limit exceeded. Too many tracking events per minute.',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    // 2. Validate visitor ID
    const visitorId = sanitizeId(body.visitorId);
    if (!visitorId) {
      throw new BadRequestException('Invalid visitorId format. Must be 8-64 alphanumeric characters.');
    }

    const eventsToProcess = (body.events || []).slice(0, 50);
    if (eventsToProcess.length === 0) {
      return { success: true, processed: 0 };
    }

    // 3. Find or Create WebVisitor
    let visitor = await this.webVisitorRepository.findOne({
      where: { organizationId, visitorId },
    });

    const now = new Date();
    if (!visitor) {
      visitor = this.webVisitorRepository.create({
        organizationId,
        visitorId,
        leadId: null,
        firstSeenAt: now,
        lastSeenAt: now,
        firstTouch: body.firstTouch || null,
        lastTouch: body.lastTouch || null,
        metadata: cleanSensitive(body.metadata || {}),
      });
      await this.webVisitorRepository.save(visitor);
    } else {
      visitor.lastSeenAt = now;
      if (body.lastTouch) {
        visitor.lastTouch = body.lastTouch;
      }
      if (body.metadata) {
        visitor.metadata = { ...(visitor.metadata || {}), ...cleanSensitive(body.metadata) };
      }
      await this.webVisitorRepository.save(visitor);
    }

    // 4. Batch Prepare and Save WebEvents
    const eventEntities: WebEvent[] = [];
    for (const item of eventsToProcess) {
      const sanitizedPath = (item.path || '/').split('?')[0].split('#')[0].slice(0, 512);
      const occurredAt = item.occurredAt ? new Date(item.occurredAt) : now;

      const event = this.webEventRepository.create({
        organizationId,
        visitorId,
        sessionId: body.sessionId || null,
        leadId: visitor.leadId || null,
        eventType: (item.eventType || 'page_view').toLowerCase().slice(0, 32),
        url: item.url ? item.url.slice(0, 1024) : null,
        path: sanitizedPath,
        title: item.title ? item.title.slice(0, 256) : null,
        referrer: item.referrer ? item.referrer.split('?')[0].slice(0, 512) : null,
        utmSource: item.utmSource ? item.utmSource.slice(0, 128) : null,
        utmMedium: item.utmMedium ? item.utmMedium.slice(0, 128) : null,
        utmCampaign: item.utmCampaign ? item.utmCampaign.slice(0, 128) : null,
        utmTerm: item.utmTerm ? item.utmTerm.slice(0, 128) : null,
        utmContent: item.utmContent ? item.utmContent.slice(0, 128) : null,
        dwellTimeMs: Math.max(0, item.dwellTimeMs || 0),
        metadata: cleanSensitive(item.metadata || {}),
        occurredAt: isNaN(occurredAt.getTime()) ? now : occurredAt,
      });

      eventEntities.push(event);
    }

    await this.webEventRepository.save(eventEntities);

    return { success: true, processed: eventEntities.length };
  }

  async getLeadJourney(
    leadId: number,
    organizationIdOverride?: number,
  ): Promise<VisitorJourneyResponseDto> {
    const orgId =
      organizationIdOverride ??
      this.cls.get<CurrentUserContext>(Auth.CURRENT_USER)?.organizationId;
    if (!orgId) throw new NotFoundException('Organization context not found');

    // 1. Verify lead belongs to this organization
    const lead = await this.leadRepository.findOne({
      where: { id: leadId, organizationId: orgId },
    });
    if (!lead) throw new NotFoundException(`Lead #${leadId} not found`);

    // 2. Fetch visitor or events for this lead
    let visitor = await this.webVisitorRepository.findOne({
      where: { organizationId: orgId, leadId },
    });

    const events = await this.webEventRepository.find({
      where: [
        { organizationId: orgId, leadId },
        ...(visitor ? [{ organizationId: orgId, visitorId: visitor.visitorId }] : []),
      ],
      order: { occurredAt: 'ASC', id: 'ASC' },
    });

    if (!visitor && events.length > 0 && events[0].visitorId) {
      visitor = await this.webVisitorRepository.findOne({
        where: { organizationId: orgId, visitorId: events[0].visitorId },
      });
    }

    // 3. Compute Summary Metrics
    let totalDwellTimeMs = 0;
    let totalPageViews = 0;
    let initialSource: string | null = null;
    let initialMedium: string | null = null;
    let initialCampaign: string | null = null;
    let initialReferrer: string | null = null;
    let conversionPath: string | null = null;
    let conversionOccurredAt: Date | null = null;

    if (visitor?.firstTouch) {
      initialSource = visitor.firstTouch.utmSource || null;
      initialMedium = visitor.firstTouch.utmMedium || null;
      initialCampaign = visitor.firstTouch.utmCampaign || null;
      initialReferrer = visitor.firstTouch.referrer || null;
    }

    const journeyItems = events.map((e) => {
      if (e.eventType === 'page_view') totalPageViews++;
      totalDwellTimeMs += e.dwellTimeMs || 0;

      if (!initialSource && e.utmSource) initialSource = e.utmSource;
      if (!initialMedium && e.utmMedium) initialMedium = e.utmMedium;
      if (!initialCampaign && e.utmCampaign) initialCampaign = e.utmCampaign;
      if (!initialReferrer && e.referrer) initialReferrer = e.referrer;

      if (e.eventType === 'form_submit') {
        conversionPath = e.path;
        conversionOccurredAt = e.occurredAt;
      }

      return {
        id: e.id,
        eventType: e.eventType,
        path: e.path,
        title: e.title,
        referrer: e.referrer,
        utmSource: e.utmSource,
        utmMedium: e.utmMedium,
        utmCampaign: e.utmCampaign,
        dwellTimeMs: e.dwellTimeMs,
        dwellTimeFormatted: formatDuration(e.dwellTimeMs),
        metadata: e.metadata,
        occurredAt: e.occurredAt,
      };
    });

    return {
      visitorId: visitor?.visitorId || (events[0]?.visitorId ?? null),
      leadId,
      firstSeenAt: visitor?.firstSeenAt || events[0]?.occurredAt || lead.createdAt,
      lastSeenAt: visitor?.lastSeenAt || events[events.length - 1]?.occurredAt || lead.createdAt,
      totalPageViews,
      totalDwellTimeMs,
      totalDwellTimeFormatted: formatDuration(totalDwellTimeMs),
      initialSource: initialSource || (initialReferrer ? 'Referral' : 'Direct / Organic'),
      initialMedium,
      initialCampaign,
      initialReferrer,
      conversionPath:
        conversionPath ||
        events.find((e) => e.eventType === 'form_submit')?.path ||
        '/sdk/deals',
      conversionOccurredAt: conversionOccurredAt || lead.createdAt,
      events: journeyItems,
    };
  }

  getTrackerScript(): string {
    return getTrackerScriptSource();
  }

  async cleanupRetention(organizationId?: number): Promise<{ deletedCount: number }> {
    let days = 90;
    if (organizationId) {
      const cfg = await this.webTrackingConfigRepository.findOne({ where: { organizationId } });
      if (cfg?.retentionDays) days = cfg.retentionDays;
    }
    const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const qb = this.webEventRepository
      .createQueryBuilder()
      .delete()
      .from(WebEvent)
      .where('occurred_at < :cutoff', { cutoff });

    if (organizationId) {
      qb.andWhere('organization_id = :organizationId', { organizationId });
    }

    const res = await qb.execute();
    return { deletedCount: res.affected || 0 };
  }
}

function sanitizeId(id?: string): string | null {
  if (!id || typeof id !== 'string') return null;
  const trimmed = id.trim();
  if (!/^[a-zA-Z0-9_-]{8,64}$/.test(trimmed)) return null;
  return trimmed;
}

const SENSITIVE_KEY_REGEX = /pass|secret|token|card|cvv|cvc|ssn|iban|routing/i;
function cleanSensitive(obj: Record<string, any>): Record<string, any> {
  const clean: Record<string, any> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (SENSITIVE_KEY_REGEX.test(k)) continue;
    if (typeof v === 'string' && /^[0-9 -]{13,19}$/.test(v)) continue;
    clean[k] = v;
  }
  return clean;
}

function formatDuration(ms: number): string {
  if (!ms || ms < 1000) return '0s';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

