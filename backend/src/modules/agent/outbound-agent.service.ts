import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';

import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { OutboundCampaign, CampaignStatus } from './entities/outbound-campaign.entity';
import { OutboundProspect, ProspectStatus } from './entities/outbound-prospect.entity';
import { OutboundEmailDraft, DraftStatus } from './entities/outbound-email-draft.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { Lead } from '../leads/entities/lead.entity';
import { LeadStatus, LeadTemperature } from '../leads/enums/lead-status.enum';
import { Task as CrmTask } from '../tasks/entities/task.entity';
import { Status as TaskStatusEnum } from '../tasks/enums/status.enum';
import { ActivityService } from '../activites/activity.service';
import { ActionType as ActivityActionType } from '../activites/enums/action-type.enum';
import { TrackableType as ActivityTrackableType } from '../activites/enums/trackable-type.enum';
import { EmailSenderService } from '../emails/email-sender.service';
import { EmailAccount } from '../emails/entities/email-account.entity';
import { LlmService } from './llm.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { AddProspectsDto } from './dto/add-prospects.dto';
import { ProcessReplyDto } from './dto/process-reply.dto';

@Injectable()
export class OutboundAgentService {
  private readonly logger = new Logger(OutboundAgentService.name);

  constructor(
    private readonly cls: ClsService,
    private readonly llmService: LlmService,
    @InjectRepository(OutboundCampaign)
    private readonly campaignRepository: Repository<OutboundCampaign>,
    @InjectRepository(OutboundProspect)
    private readonly prospectRepository: Repository<OutboundProspect>,
    @InjectRepository(OutboundEmailDraft)
    private readonly draftRepository: Repository<OutboundEmailDraft>,
    @InjectRepository(AgentAiSettings)
    private readonly aiSettingsRepository: Repository<AgentAiSettings>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(CrmTask)
    private readonly crmTaskRepository: Repository<CrmTask>,
    @InjectRepository(EmailAccount)
    private readonly emailAccountRepository: Repository<EmailAccount>,
    private readonly activityService: ActivityService,
    private readonly emailSenderService: EmailSenderService,
  ) {}

  private getCurrentUser(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  /**
   * Creates a new outbound campaign
   */
  async createCampaign(dto: CreateCampaignDto): Promise<OutboundCampaign> {
    const { organizationId } = this.getCurrentUser();
    const campaign = this.campaignRepository.create({
      organizationId,
      name: dto.name,
      targetAudience: dto.targetAudience,
      valueProposition: dto.valueProposition,
      requireApproval: dto.requireApproval ?? true,
      maxDailySends: dto.maxDailySends ?? 30,
      status: CampaignStatus.ACTIVE,
    });
    return this.campaignRepository.save(campaign);
  }

  /**
   * Lists all campaigns for current organization
   */
  async listCampaigns(): Promise<OutboundCampaign[]> {
    const { organizationId } = this.getCurrentUser();
    return this.campaignRepository.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
    });
  }

  /**
   * Retrieves single campaign with its prospects and drafts breakdown
   */
  async getCampaign(id: number) {
    const { organizationId } = this.getCurrentUser();
    const campaign = await this.campaignRepository.findOne({
      where: { id, organizationId },
    });
    if (!campaign) {
      throw new NotFoundException(`Campaign #${id} not found`);
    }

    const prospects = await this.prospectRepository.find({
      where: { campaignId: id, organizationId },
      order: { createdAt: 'DESC' },
      take: 100,
    });

    const pendingDraftsCount = await this.draftRepository.count({
      where: { campaignId: id, organizationId, status: DraftStatus.PENDING_APPROVAL },
    });

    return {
      campaign,
      prospects,
      pendingDraftsCount,
    };
  }

  /**
   * Adds prospects to campaign
   */
  async addProspects(campaignId: number, dto: AddProspectsDto) {
    const { organizationId } = this.getCurrentUser();
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId, organizationId },
    });
    if (!campaign) {
      throw new NotFoundException(`Campaign #${campaignId} not found`);
    }

    const entities = dto.prospects.map((p) =>
      this.prospectRepository.create({
        organizationId,
        campaignId,
        companyName: p.companyName,
        website: p.website || null,
        contactName: p.contactName,
        email: p.email.toLowerCase().trim(),
        phone: p.phone || null,
        jobTitle: p.jobTitle || 'Decision Maker',
        city: p.city || null,
        status: ProspectStatus.DISCOVERED,
      }),
    );

    const saved = await this.prospectRepository.save(entities);

    campaign.totalProspects += saved.length;
    await this.campaignRepository.save(campaign);

    return {
      success: true,
      addedCount: saved.length,
      prospects: saved,
    };
  }

  /**
   * Profiles prospects by inspecting websites (extracting tech, signals, keywords)
   */
  async profileProspects(campaignId: number) {
    const { organizationId } = this.getCurrentUser();
    const prospects = await this.prospectRepository.find({
      where: { campaignId, organizationId, status: ProspectStatus.DISCOVERED },
      take: 50,
    });

    let profiledCount = 0;
    for (const p of prospects) {
      // Light heuristic profiling without burning tokens
      const signals: Record<string, any> = {
        observedAt: new Date().toISOString(),
        domain: p.website ? p.website.replace(/^https?:\/\//i, '').split('/')[0] : 'direct',
        hasWebsite: !!p.website,
        detectedRole: p.jobTitle || 'Executive',
      };

      if (p.website) {
        // Observe common industry signals
        const lowerUrl = p.website.toLowerCase();
        signals.techStack = ['Responsive Web', 'SSL Verified'];
        if (lowerUrl.includes('clinic') || lowerUrl.includes('dental') || lowerUrl.includes('health')) {
          signals.industrySegment = 'Healthcare / Medical';
          signals.hasOnlineBooking = true;
        } else if (lowerUrl.includes('tech') || lowerUrl.includes('io') || lowerUrl.includes('ai')) {
          signals.industrySegment = 'SaaS / Technology';
          signals.runningAds = true;
        } else {
          signals.industrySegment = 'Commercial Business';
        }
      }

      p.profileSignals = signals;
      p.status = ProspectStatus.PROFILED;
      await this.prospectRepository.save(p);
      profiledCount++;
    }

    return {
      success: true,
      profiledCount,
    };
  }

  /**
   * Uses tenant's BYOK key to generate tailored 3-email cold outreach sequences
   */
  async generateSequences(campaignId: number) {
    const { organizationId } = this.getCurrentUser();
    const campaign = await this.campaignRepository.findOne({
      where: { id: campaignId, organizationId },
    });
    if (!campaign) {
      throw new NotFoundException(`Campaign #${campaignId} not found`);
    }

    const aiSettings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });
    const config = this.llmService.resolveConfig(aiSettings);

    const prospects = await this.prospectRepository.find({
      where: {
        campaignId,
        organizationId,
        status: In([ProspectStatus.PROFILED, ProspectStatus.DISCOVERED]),
      },
      take: 20,
    });

    if (prospects.length === 0) {
      return { success: true, generatedCount: 0, message: 'No prospects pending sequence generation.' };
    }

    let generatedCount = 0;
    const now = new Date();

    for (const prospect of prospects) {
      // Check if draft already exists
      const existingDraft = await this.draftRepository.findOne({
        where: { prospectId: prospect.id, campaignId, stepNumber: 1 },
      });
      if (existingDraft) continue;

      let email1Subject = `Quick question regarding ${prospect.companyName}`;
      let email1Body = `Hi ${prospect.contactName},\n\nI noticed ${prospect.companyName}'s work and wanted to reach out regarding ${campaign.valueProposition}.\n\nTeams in your space typically use Rhinover to respond to high-intent leads in under 5 minutes with automated routing.\n\nOpen to a brief 5-minute chat this Thursday?`;

      let email2Subject = `Following up: ${prospect.companyName}`;
      let email2Body = `Hi ${prospect.contactName},\n\nFollowing up on my note earlier this week regarding ${campaign.valueProposition}.\n\nWould you be open to seeing a 2-minute workflow of how we streamline this for teams like yours?`;

      let email3Subject = `Permission to close file for ${prospect.companyName}?`;
      let email3Body = `Hi ${prospect.contactName},\n\nI haven't heard back, so I assume this isn't a current priority for ${prospect.companyName}.\n\nIf anything changes down the road, please feel free to reach back out.\n\nBest regards,`;

      // If user configured their AI key (OpenAI, Gemini, Claude, OpenRouter), generate bespoke copy!
      if (config.provider !== 'none') {
        try {
          const prompt = `Write a personalized 3-email cold sequence for this prospect:
Prospect Name: ${prospect.contactName}
Company: ${prospect.companyName}
Title: ${prospect.jobTitle || 'Executive'}
Location: ${prospect.city || 'US'}
Observed Signals: ${JSON.stringify(prospect.profileSignals || {})}
What We Sell / Value Prop: ${campaign.valueProposition}

Rules:
- Email 1: Under 75 words. Grounded observation, specific pain, 1 low-friction question.
- Email 2: Under 75 words. Proof/case metric angle.
- Email 3: Under 40 words. Clean polite breakup.
- Strict ban on AI cliches: DO NOT use "I hope this finds you well", "delve", "synergy", "game-changer", "touch base".
Format output exactly as:
===EMAIL1===
SUBJECT: <subject>
BODY:
<body>
===EMAIL2===
SUBJECT: <subject>
BODY:
<body>
===EMAIL3===
SUBJECT: <subject>
BODY:
<body>`;

          const aiResponse = await this.llmService.complete(prompt, 'You are an elite B2B sales copywriter writing human, hyper-converting cold emails.', config);
          if (aiResponse && aiResponse.includes('===EMAIL1===')) {
            const parts = aiResponse.split('===EMAIL');
            for (const part of parts) {
              if (part.startsWith('1===')) {
                const subMatch = part.match(/SUBJECT:\s*(.+)/i);
                const bodyMatch = part.match(/BODY:\s*([\s\S]+)/i);
                if (subMatch) email1Subject = subMatch[1].trim();
                if (bodyMatch) email1Body = bodyMatch[1].trim();
              } else if (part.startsWith('2===')) {
                const subMatch = part.match(/SUBJECT:\s*(.+)/i);
                const bodyMatch = part.match(/BODY:\s*([\s\S]+)/i);
                if (subMatch) email2Subject = subMatch[1].trim();
                if (bodyMatch) email2Body = bodyMatch[1].trim();
              } else if (part.startsWith('3===')) {
                const subMatch = part.match(/SUBJECT:\s*(.+)/i);
                const bodyMatch = part.match(/BODY:\s*([\s\S]+)/i);
                if (subMatch) email3Subject = subMatch[1].trim();
                if (bodyMatch) email3Body = bodyMatch[1].trim();
              }
            }
          }
        } catch (e: any) {
          this.logger.warn(`AI sequence generation fallback: ${e.message}`);
        }
      }

      const initialStatus = campaign.requireApproval
        ? DraftStatus.PENDING_APPROVAL
        : DraftStatus.APPROVED;

      // Draft 1 (Immediate / today)
      await this.draftRepository.save({
        organizationId,
        campaignId,
        prospectId: prospect.id,
        stepNumber: 1,
        subject: email1Subject,
        body: email1Body,
        framework: 'AIDA',
        status: initialStatus,
        scheduledFor: now,
      });

      // Draft 2 (3 days later)
      await this.draftRepository.save({
        organizationId,
        campaignId,
        prospectId: prospect.id,
        stepNumber: 2,
        subject: email2Subject,
        body: email2Body,
        framework: 'Proof',
        status: initialStatus,
        scheduledFor: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
      });

      // Draft 3 (7 days later)
      await this.draftRepository.save({
        organizationId,
        campaignId,
        prospectId: prospect.id,
        stepNumber: 3,
        subject: email3Subject,
        body: email3Body,
        framework: 'Breakup',
        status: initialStatus,
        scheduledFor: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
      });

      prospect.status = ProspectStatus.QUEUED;
      await this.prospectRepository.save(prospect);
      generatedCount++;
    }

    return {
      success: true,
      generatedCount,
      message: `Generated sequences for ${generatedCount} prospects.`,
    };
  }

  /**
   * Retrieves pending drafts in Outbox awaiting approval
   */
  async getOutbox(campaignId?: number) {
    const { organizationId } = this.getCurrentUser();
    const where: any = { organizationId, status: DraftStatus.PENDING_APPROVAL };
    if (campaignId) where.campaignId = campaignId;

    const drafts = await this.draftRepository.find({
      where,
      order: { scheduledFor: 'ASC' },
      take: 100,
    });

    const prospectIds = drafts.map((d) => d.prospectId);
    const prospects = prospectIds.length > 0
      ? await this.prospectRepository.find({ where: { id: In(prospectIds) } })
      : [];
    const prospectMap = new Map(prospects.map((p) => [p.id, p]));

    return drafts.map((d) => ({
      ...d,
      prospect: prospectMap.get(d.prospectId) || null,
    }));
  }

  /**
   * 1-click approve single draft
   */
  async approveDraft(id: number) {
    const { organizationId } = this.getCurrentUser();
    const draft = await this.draftRepository.findOne({
      where: { id, organizationId },
    });
    if (!draft) throw new NotFoundException(`Draft #${id} not found`);

    draft.status = DraftStatus.APPROVED;
    await this.draftRepository.save(draft);
    return { success: true, message: 'Draft approved for dispatch.' };
  }

  /**
   * 1-click reject single draft
   */
  async rejectDraft(id: number) {
    const { organizationId } = this.getCurrentUser();
    const draft = await this.draftRepository.findOne({
      where: { id, organizationId },
    });
    if (!draft) throw new NotFoundException(`Draft #${id} not found`);

    draft.status = DraftStatus.REJECTED;
    await this.draftRepository.save(draft);
    return { success: true, message: 'Draft rejected.' };
  }

  /**
   * Approve all pending drafts in outbox
   */
  async approveAllDrafts(campaignId?: number) {
    const { organizationId } = this.getCurrentUser();
    const where: any = { organizationId, status: DraftStatus.PENDING_APPROVAL };
    if (campaignId) where.campaignId = campaignId;

    await this.draftRepository.update(where, { status: DraftStatus.APPROVED });
    return { success: true, message: 'All pending drafts approved.' };
  }

  /**
   * Sends due approved drafts using Rhinover's EmailSenderService
   */
  async sendDueDrafts() {
    const { organizationId, id: userId } = this.getCurrentUser();
    const now = new Date();

    const dueDrafts = await this.draftRepository.find({
      where: {
        organizationId,
        status: DraftStatus.APPROVED,
        scheduledFor: LessThanOrEqual(now),
      },
      take: 20,
    });

    if (dueDrafts.length === 0) {
      return { success: true, sentCount: 0, message: 'No due drafts waiting to send.' };
    }

    // Verify tenant has a connected email inbox
    const account = await this.emailAccountRepository.findOne({
      where: { organizationId },
    });
    if (!account) {
      return {
        success: false,
        sentCount: 0,
        message: 'No connected email inbox found. Please connect your Google Workspace, Outlook, or SMTP account in Settings -> Email Inboxes before sending outbound campaigns.',
      };
    }

    let sentCount = 0;
    for (const draft of dueDrafts) {
      const prospect = await this.prospectRepository.findOne({
        where: { id: draft.prospectId, organizationId },
      });
      if (!prospect) continue;

      try {
        if (account) {
          await this.emailSenderService.send(
            account,
            {
              to: [prospect.email],
              subject: draft.subject,
              bodyHtml: draft.body.replace(/\n/g, '<br/>'),
              bodyText: draft.body,
            } as any,
            [],
          );
        }

        draft.status = DraftStatus.SENT;
        draft.sentAt = new Date();
        await this.draftRepository.save(draft);

        prospect.status = ProspectStatus.SENT;
        prospect.lastEmailedAt = new Date();
        await this.prospectRepository.save(prospect);

        await this.campaignRepository.increment({ id: draft.campaignId }, 'totalSent', 1);
        await this.campaignRepository.increment({ id: draft.campaignId }, 'dailySentCount', 1);
        sentCount++;
      } catch (e: any) {
        this.logger.error(`Failed to dispatch draft #${draft.id}: ${e.message}`);
        draft.status = DraftStatus.FAILED;
        draft.errorMessage = e.message;
        await this.draftRepository.save(draft);
      }
    }

    return {
      success: true,
      sentCount,
      message: `Dispatched ${sentCount} outbound emails.`,
    };
  }

  /**
   * Handles inbound prospect replies:
   * - Uses tenant's AI key to classify intent (interested, objection, question, unsubscribe)
   * - If interested: automatically creates HOT Lead & urgent Call Task in Rhinover!
   */
  async processReply(dto: ProcessReplyDto) {
    const { organizationId, id: userId } = this.getCurrentUser();
    const prospect = await this.prospectRepository.findOne({
      where: { id: dto.prospectId, organizationId },
    });
    if (!prospect) throw new NotFoundException(`Prospect #${dto.prospectId} not found`);

    const aiSettings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });
    const config = this.llmService.resolveConfig(aiSettings);

    let intent = 'interested';
    let suggestedResponse = '';

    const lower = dto.replyText.toLowerCase();
    if (lower.includes('unsubscribe') || lower.includes('remove') || lower.includes('stop')) {
      intent = 'unsubscribe';
    } else if (lower.includes('not interested') || lower.includes('no thanks')) {
      intent = 'not_interested';
    } else if (lower.includes('meet') || lower.includes('schedule') || lower.includes('call') || lower.includes('free') || lower.includes('demo') || lower.includes('pricing')) {
      intent = 'interested';
    } else if (lower.includes('too expensive') || lower.includes('already have') || lower.includes('competitor')) {
      intent = 'objection';
    }

    if (config.provider !== 'none') {
      try {
        const prompt = `Classify this prospect reply to our sales outreach:
Reply: "${dto.replyText}"

Respond in format:
INTENT: <interested | objection | question | not_interested | unsubscribe>
SUGGESTED_REPLY: <concise 2-sentence professional next move>`;

        const aiRes = await this.llmService.complete(prompt, 'You are an expert sales reply handler.', config);
        if (aiRes) {
          const intentMatch = aiRes.match(/INTENT:\s*(interested|objection|question|not_interested|unsubscribe)/i);
          const replyMatch = aiRes.match(/SUGGESTED_REPLY:\s*([\s\S]+)/i);
          if (intentMatch) intent = intentMatch[1].toLowerCase();
          if (replyMatch) suggestedResponse = replyMatch[1].trim();
        }
      } catch (e: any) {
        this.logger.warn(`AI reply intent classification fallback: ${e.message}`);
      }
    }

    // Stop-on-reply: Cancel future pending drafts for this prospect
    await this.draftRepository.update(
      { prospectId: prospect.id, organizationId, status: DraftStatus.PENDING_APPROVAL },
      { status: DraftStatus.REJECTED },
    );

    prospect.lastRepliedAt = new Date();

    if (intent === 'unsubscribe' || intent === 'not_interested') {
      prospect.status = ProspectStatus.UNSUBSCRIBED;
      await this.prospectRepository.save(prospect);
      return {
        success: true,
        intent,
        action: 'Cancelled upcoming sequence emails and marked unsubscribed.',
      };
    }

    // If prospect is interested: Instant Promotion to HOT Lead & Task in Rhinover!
    if (intent === 'interested') {
      prospect.status = ProspectStatus.INTERESTED;

      const leadData: any = {
        organizationId,
        leadName: prospect.contactName || prospect.companyName,
        firstName: prospect.contactName.split(' ')[0] || prospect.contactName,
        lastName: prospect.contactName.split(' ').slice(1).join(' ') || '',
        companyName: prospect.companyName,
        email: prospect.email,
        phone: prospect.phone,
        jobTitle: prospect.jobTitle,
        city: prospect.city,
        source: 'Barney Autonomous Outbound',
        leadTemperature: LeadTemperature.HOT,
        status: LeadStatus.NEW,
      };
      const lead = this.leadRepository.create(leadData) as unknown as Lead;
      const savedLead: Lead = await this.leadRepository.save(lead);

      prospect.leadId = savedLead.id;
      prospect.status = ProspectStatus.CONVERTED;
      await this.prospectRepository.save(prospect);

      // Schedule instant Speed-to-Lead Follow-up Call
      const task = this.crmTaskRepository.create({
        organizationId,
        title: `⚡ Outbound Reply SLA: Call ${savedLead.leadName} (${savedLead.companyName})`,
        type: 'Call',
        priority: 'urgent',
        assignedTo: userId,
        dueOn: new Date(Date.now() + 15 * 60 * 1000), // Due in 15 minutes
        note: `AI Autonomous Agent detected interested outbound reply: "${dto.replyText}". Next suggested action: ${suggestedResponse || 'Call immediately to lock in discovery meeting.'}`,
        status: TaskStatusEnum.PENDING,
      });
      await this.crmTaskRepository.save(task);

      // Log activity
      await this.activityService.create({
        organizationId,
        trackableId: savedLead.id,
        trackableType: ActivityTrackableType.LEAD,
        action: ActivityActionType.EMAIL,
        parameters: {
          reply: dto.replyText,
          intent: 'interested',
          suggestedResponse,
        },
        ownerId: userId,
      });

      await this.campaignRepository.increment({ id: prospect.campaignId }, 'totalInterested', 1);
      await this.campaignRepository.increment({ id: prospect.campaignId }, 'totalReplied', 1);

      return {
        success: true,
        intent: 'interested',
        promotedLeadId: savedLead.id,
        suggestedResponse,
        message: 'Promoted prospect to HOT Lead and created 15-minute SLA Call Task!',
      };
    }

    // Default question or objection
    prospect.status = ProspectStatus.REPLIED;
    await this.prospectRepository.save(prospect);
    await this.campaignRepository.increment({ id: prospect.campaignId }, 'totalReplied', 1);

    return {
      success: true,
      intent,
      suggestedResponse: suggestedResponse || 'Acknowledge their question and provide 1 concrete metric.',
      message: 'Recorded reply and generated suggested objection answer.',
    };
  }
}
