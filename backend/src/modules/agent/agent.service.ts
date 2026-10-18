import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';

import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { ContactFact, FactStatus, EvidenceTier } from './entities/contact-fact.entity';
import { ContactBrief } from './entities/contact-brief.entity';
import { AgentTask, TaskKind, TaskLane, TaskStatus } from './entities/agent-task.entity';
import { AgentConversation, MessageRole } from './entities/agent-conversation.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { Lead } from '../leads/entities/lead.entity';
import { WebEvent } from '../sdk/entities/web-event.entity';
import { Task as CrmTask } from '../tasks/entities/task.entity';
import { TaskAssociation } from '../tasks/entities/task-association.entity';
import { TrackableType as TaskTrackableType } from '../tasks/enums/trackable-type.enum';
import { Status as TaskStatusEnum } from '../tasks/enums/status.enum';
import { Note } from '../notes/entities/note.entity';
import { NoteAssociation } from '../notes/entities/note-association.entity';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { ActivityService } from '../activites/activity.service';
import { ActionType as ActivityActionType } from '../activites/enums/action-type.enum';
import { TrackableType as ActivityTrackableType } from '../activites/enums/trackable-type.enum';
import { DecideFactDto } from './dto/decide-fact.dto';
import { ClarifyDto } from './dto/clarify.dto';
import { UpdateAiSettingsDto } from './dto/update-ai-settings.dto';
import { TestAiKeyDto } from './dto/test-ai-key.dto';
import { ExecuteActionDto } from './dto/execute-action.dto';
import { LlmService } from './llm.service';

@Injectable()
export class AgentService {
  private readonly logger = new Logger(AgentService.name);

  constructor(
    private readonly cls: ClsService,
    private readonly configService: ConfigService,
    private readonly dataSource: DataSource,
    private readonly llmService: LlmService,
    @InjectRepository(ContactFact)
    private readonly factRepository: Repository<ContactFact>,
    @InjectRepository(ContactBrief)
    private readonly briefRepository: Repository<ContactBrief>,
    @InjectRepository(AgentTask)
    private readonly agentTaskRepository: Repository<AgentTask>,
    @InjectRepository(AgentConversation)
    private readonly conversationRepository: Repository<AgentConversation>,
    @InjectRepository(AgentAiSettings)
    private readonly aiSettingsRepository: Repository<AgentAiSettings>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(WebEvent)
    private readonly webEventRepository: Repository<WebEvent>,
    @InjectRepository(CrmTask)
    private readonly crmTaskRepository: Repository<CrmTask>,
    @InjectRepository(TaskAssociation)
    private readonly taskAssociationRepository: Repository<TaskAssociation>,
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
    @InjectRepository(NoteAssociation)
    private readonly noteAssociationRepository: Repository<NoteAssociation>,
    private readonly whatsAppService: WhatsAppService,
    private readonly activityService: ActivityService,
  ) {}

  private getCurrentUser(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  /**
   * Retrieves or auto-synthesizes an Executive Brief for a Lead
   */
  async getLeadBrief(leadId: number): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    let brief = await this.briefRepository.findOne({
      where: { leadId, organizationId },
      order: { createdAt: 'DESC' },
    });

    if (!brief) {
      brief = await this.generateLeadBrief(leadId);
    }
    return brief;
  }

  /**
   * Synthesizes a structured 1-page executive brief dossier for the lead
   */
  async generateLeadBrief(leadId: number): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    const lead = await this.leadRepository.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead #${leadId} not found`);
    }

    // Heuristic & Grounded synthesis
    const leadName = lead.leadName || `${lead.firstName || ''} ${lead.lastName || ''}`.trim() || 'Prospect';
    const company = lead.companyName || 'Independent Company';
    const role = lead.jobTitle || 'Decision Maker';
    const industry = lead.industry || 'Technology & Business Services';
    const source = lead.source || 'Inbound Web Capture';
    const temp = lead.leadTemperature || 'WARM';

    // Fetch pre-conversion web journey events
    const webEvents = await this.webEventRepository.find({
      where: { leadId, organizationId },
      order: { occurredAt: 'ASC' },
      take: 20,
    });

    let webJourneySummary = '';
    const visitedPages: string[] = [];
    let totalDwellMs = 0;
    let initialCampaign = '';
    let initialReferrer = '';

    if (webEvents && webEvents.length > 0) {
      for (const ev of webEvents) {
        if (ev.dwellTimeMs) totalDwellMs += ev.dwellTimeMs;
        if (!initialCampaign && ev.utmCampaign) initialCampaign = ev.utmCampaign;
        if (!initialReferrer && ev.referrer) initialReferrer = ev.referrer;
        if (ev.eventType === 'page_view' && ev.path) {
          visitedPages.push(`${ev.path} (${ev.title || 'Page'}, ${Math.round((ev.dwellTimeMs || 0) / 1000)}s)`);
        }
      }
      const dwellFormatted = totalDwellMs > 0 ? `${Math.round(totalDwellMs / 1000)}s` : '0s';
      webJourneySummary = `Visited ${visitedPages.length} pre-conversion pages: ${visitedPages.slice(0, 4).join(' -> ')}. Total dwell time: ${dwellFormatted}.${initialCampaign ? ` Campaign: "${initialCampaign}".` : ''}${initialReferrer ? ` Referrer: "${initialReferrer}".` : ''}`;
    }

    let summary = `${leadName} is a ${temp.toLowerCase()} inbound prospect serving as ${role} at ${company} (${industry}). Captured via ${source}, with an active speed-to-lead response target.`;
    if (webJourneySummary) {
      summary += ` ${webJourneySummary}`;
    }

    let companyOverview = `${company} operates in the ${industry} space${lead.website ? ` (website: ${lead.website})` : ''}. Estimated revenue: ${lead.annualRevenue || 'Growth Stage'}, Team size: ${lead.noOfEmployees || '10-50 employees'}.`;

    let talkingPoints = [
      `Acknowledge their recent ${source.toLowerCase()} inquiry regarding enterprise scalability.`,
      `Highlight Rhinover's automated speed-to-lead SLAs and instant telephony/WhatsApp workflows.`,
      `Inquire about ${company}'s current sales process bottlenecks and response velocity.`,
      `Offer a tailored demo focusing on ${industry}-specific CRM automation.`,
    ];

    if (visitedPages.some((p) => p.toLowerCase().includes('pricing'))) {
      talkingPoints.unshift('Prospect spent significant dwell time evaluating your pricing tiers. Lead with transparent pricing, fast ROI, and 0% UPI gateway fee options.');
    }
    if (initialCampaign) {
      talkingPoints.unshift(`Acknowledge their direct response to your "${initialCampaign}" marketing campaign.`);
    }

    let painPoints = [
      `Slow response times leading to lead decay and lost opportunities.`,
      `Fragmented sales communications across email, phone, and WhatsApp.`,
      `Lack of executive visibility into deal stage dwell-times and rep SLAs.`,
    ];

    let recommendedAction = temp === 'HOT'
      ? `High Priority: Execute 1-click Exotel/Twilio call immediately before the 5-minute SLA timer expires.`
      : `Send personalized WhatsApp introduction greeting, followed by direct phone outreach.`;

    let modelName = 'rhinover-heuristic-v1';

    const aiSettings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const prompt = `Synthesize an executive intelligence brief for sales outreach to this lead:
Lead Name: ${leadName}
Company: ${company}
Job Title: ${role}
Industry: ${industry}
Website: ${lead.website || 'N/A'}
Annual Revenue: ${lead.annualRevenue || 'N/A'}
Employee Count: ${lead.noOfEmployees || 'N/A'}
Inbound Source: ${source}
Lead Temperature: ${temp}
Pre-Conversion Web Browsing Journey: ${webJourneySummary || 'Direct form submission / No prior web tracking history'}
SLA Target: ${lead.slaStatus || 'PENDING'} (Due: ${lead.slaDueAt ? new Date(lead.slaDueAt).toLocaleTimeString() : 'Immediate'})

Return a JSON object with:
- "summary": string (concise 2-sentence executive summary emphasizing what they browsed and their intent)
- "companyOverview": string (brief description of what their company does and their market)
- "talkingPoints": string[] (3-4 tailored outreach talking points incorporating their pre-conversion browsing)
- "painPoints": string[] (3 business bottlenecks or friction points)
- "recommendedAction": string (actionable speed-to-lead instruction for the sales rep)`;

        const aiData = await this.llmService.generateJson<{
          summary?: string;
          companyOverview?: string;
          talkingPoints?: string[];
          painPoints?: string[];
          recommendedAction?: string;
        }>(prompt, 'You are an elite B2B Sales Intelligence AI Agent for Rhinover CRM.', config);

        if (aiData && aiData.summary) {
          summary = aiData.summary;
          if (aiData.companyOverview) companyOverview = aiData.companyOverview;
          if (aiData.talkingPoints?.length) talkingPoints = aiData.talkingPoints;
          if (aiData.painPoints?.length) painPoints = aiData.painPoints;
          if (aiData.recommendedAction) recommendedAction = aiData.recommendedAction;
          modelName = `${config.provider}/${config.model}`;
        }
      } catch (err: any) {
        this.logger.warn(`AI brief generation failed, using fallback: ${err.message}`);
      }
    }

    const brief = this.briefRepository.create({
      organizationId,
      leadId,
      summary,
      companyOverview,
      talkingPoints,
      painPoints,
      recentInteractions: `Lead captured via ${source}. ${webJourneySummary ? `Observed web path: ${visitedPages.slice(0, 3).join(', ')}.` : ''} Speed-to-lead countdown active.`,
      recommendedAction,
      generatedByModel: modelName,
    });

    const savedBrief = await this.briefRepository.save(brief);

    // Also populate initial grounded facts if none exist yet
    await this.seedInitialFacts(lead, initialCampaign, visitedPages[0]);

    return savedBrief;
  }

  /**
   * Populate grounded evidence facts observed from the inbound submission & web journey
   */
  private async seedInitialFacts(
    lead: Lead,
    campaign?: string,
    topPage?: string,
  ): Promise<void> {
    const existing = await this.factRepository.count({
      where: { leadId: lead.id, organizationId: lead.organizationId },
    });
    if (existing > 0) return;

    const initialFacts: Partial<ContactFact>[] = [];

    if (lead.email) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'email',
        value: lead.email,
        source: 'inbound.form',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (lead.phone) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'phone',
        value: lead.phone,
        source: 'inbound.form',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (lead.jobTitle) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'jobTitle',
        value: lead.jobTitle,
        source: 'inbound.form',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (lead.companyName) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'companyName',
        value: lead.companyName,
        source: 'inbound.form',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (campaign) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'acquisitionCampaign',
        value: campaign,
        source: 'web_journey.utm',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (topPage) {
      initialFacts.push({
        organizationId: lead.organizationId,
        leadId: lead.id,
        field: 'topInterestPage',
        value: topPage,
        source: 'web_journey.tracker',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
      });
    }

    if (initialFacts.length > 0) {
      await this.factRepository.save(initialFacts);
    }
  }

  /**
   * Gets all facts (both accepted and pending suggestions) for a Lead
   */
  async getLeadFacts(leadId: number): Promise<{
    accepted: ContactFact[];
    pending: ContactFact[];
    rejected: ContactFact[];
  }> {
    const { organizationId } = this.getCurrentUser();
    const facts = await this.factRepository.find({
      where: { leadId, organizationId },
      order: { createdAt: 'DESC' },
    });

    return {
      accepted: facts.filter((f) => f.status === FactStatus.ACCEPTED),
      pending: facts.filter((f) => f.status === FactStatus.PENDING),
      rejected: facts.filter((f) => f.status === FactStatus.REJECTED),
    };
  }

  /**
   * Decide on a fact suggestion (Accept or Reject)
   */
  async decideFact(factId: number, dto: DecideFactDto): Promise<ContactFact> {
    const { organizationId, id: userId } = this.getCurrentUser();
    const fact = await this.factRepository.findOne({
      where: { id: factId, organizationId },
    });

    if (!fact) {
      throw new NotFoundException(`Fact #${factId} not found`);
    }

    fact.status = dto.status;
    fact.decidedByUserId = userId;
    fact.decidedAt = new Date();

    const saved = await this.factRepository.save(fact);

    // If accepted, update the corresponding field on the Lead
    if (dto.status === FactStatus.ACCEPTED && fact.leadId) {
      const allowedFields = ['jobTitle', 'phone', 'website', 'companyName', 'industry', 'city', 'country'];
      if (allowedFields.includes(fact.field)) {
        await this.leadRepository.update(
          { id: fact.leadId, organizationId },
          { [fact.field]: fact.value },
        );
      }
    }

    return saved;
  }

  /**
   * Get chat transcript for a lead
   */
  async getLeadChat(leadId: number): Promise<AgentConversation[]> {
    const { organizationId } = this.getCurrentUser();
    return this.conversationRepository.find({
      where: { leadId, organizationId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Chat with the record agent
   */
  async chatWithLeadAgent(leadId: number, message: string): Promise<AgentConversation> {
    const { organizationId, id: userId } = this.getCurrentUser();
    const lead = await this.leadRepository.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead #${leadId} not found`);
    }

    // 1. Save user turn
    await this.conversationRepository.save({
      organizationId,
      leadId,
      userId,
      role: MessageRole.USER,
      content: message,
    });

    // 2. Synthesize agent turn via AI if configured, or fallback heuristics
    const brief = await this.getLeadBrief(leadId);
    let agentReply = '';

    const webEvents = await this.webEventRepository.find({
      where: { leadId, organizationId },
      order: { occurredAt: 'ASC' },
      take: 15,
    });
    const journeyPages = webEvents
      .filter((e) => e.eventType === 'page_view' && e.path)
      .map((e) => `${e.title || e.path} (${Math.round((e.dwellTimeMs || 0) / 1000)}s)`)
      .slice(0, 5)
      .join(', ');
    const campaign =
      webEvents.find((e) => e.utmCampaign)?.utmCampaign ||
      webEvents.find((e) => e.referrer)?.referrer;

    const aiSettings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const systemPrompt = `You are the AI Sales Copilot for this specific lead in Rhinover CRM.
Lead Name: ${lead.leadName}
Company: ${lead.companyName || 'Independent'}
Job Title: ${lead.jobTitle || 'Executive'}
Industry: ${lead.industry || 'Technology / Business'}
Overview: ${brief.summary}
Company Intelligence: ${brief.companyOverview || 'N/A'}
Recommended Next Move: ${brief.recommendedAction || 'N/A'}

Pre-Conversion Web Journey:
- Visited Pages: ${journeyPages || 'Direct Form Submission'}
- Campaign / Referrer: ${campaign || 'Direct / Organic'}
- SLA Window: Respond within 5 minutes to maximize contact rate.

Guidelines:
- Answer the sales rep's requests directly.
- If asked to draft an email or message, write high-converting, professional, tailored copy.
- If asked for pitch angles, provide 2-3 specific talking points referencing their browsing journey.
- Keep responses concise, actionable, and ready to use.`;

        const aiText = await this.llmService.complete(message, systemPrompt, config);
        if (aiText) {
          agentReply = aiText;
        }
      } catch (err: any) {
        this.logger.warn(`AI chat completion failed, falling back: ${err.message}`);
      }
    }

    if (!agentReply) {
      const lower = message.toLowerCase();
      if (lower.includes('email') || lower.includes('draft') || lower.includes('template')) {
        agentReply = `**Draft Outreach Email:**\n\n**Subject:** Quick question regarding ${lead.companyName || 'your business'} & SLA response velocity\n\nHi ${lead.firstName || lead.leadName},\n\nI noticed your recent inquiry and saw you're leading ${lead.jobTitle || 'operations'} at ${lead.companyName || 'your company'}.\n\nTeams like yours typically use Rhinover to cut lead response times to under 5 minutes with automated Exotel calling and WhatsApp flows.\n\nDo you have 10 minutes this Tuesday at 2 PM to explore how we can replicate this for ${lead.companyName || 'your team'}?\n\nBest regards,\nSales Team`;
      } else if (lower.includes('pitch') || lower.includes('talking point') || lower.includes('say')) {
        agentReply = `**Suggested Pitch Angles for ${lead.leadName}:**\n1. **Speed Advantage:** Mention that responding in under 5 minutes increases contact rate by 8x.\n2. **Browsing Intent:** Address interest shown in ${journeyPages ? journeyPages.split(',')[0] : 'platform capabilities'}.\n3. **Multi-Channel:** Mention instant Exotel cellular bridge + WhatsApp follow-ups.\n4. **Custom Properties & ERP Integration:** Highlight that Rhinover connects directly with ERPNext/backends with zero seat markups.`;
      } else if (lower.includes('journey') || lower.includes('page') || lower.includes('view') || lower.includes('browse') || lower.includes('site')) {
        agentReply = `**Prospect Pre-Conversion Web Journey:**\n- **Pages Browsed:** ${journeyPages || 'Direct Submission'}\n- **Source/Campaign:** ${campaign || 'Direct / Organic'}\n\n**Strategy Tip:** Focus your call on the exact topics they reviewed on their visit.`;
      } else if (lower.includes('who') || lower.includes('company') || lower.includes('background')) {
        agentReply = `${lead.leadName} is ${lead.jobTitle || 'a decision maker'} at ${lead.companyName || 'an organization'} (${lead.industry || 'Business'}). Lead temperature is **${lead.leadTemperature}**, captured via **${lead.source || 'Inbound'}**.\n\n${brief.companyOverview || ''}`;
      } else {
        agentReply = `I've analyzed the record for **${lead.leadName}** at **${lead.companyName || 'Company'}**.\n\nKey recommendation: ${brief.recommendedAction}\n\nYou can ask me to draft an email, generate customized talking points, or inspect observed verified facts.`;
      }
    }

    const agentTurn = await this.conversationRepository.save({
      organizationId,
      leadId,
      userId: null,
      role: MessageRole.AGENT,
      content: agentReply,
    });

    return agentTurn;
  }

  /**
   * Executes a CRM action requested by the rep or agent:
   * - 'create_task': schedules a follow-up / SLA task
   * - 'send_whatsapp': dispatches an intro WhatsApp template or message
   * - 'update_lead': updates lead temperature or status
   * - 'add_timeline_note': records internal sales strategy note
   */
  async executeCrmAction(leadId: number, dto: ExecuteActionDto) {
    const { organizationId, id: userId } = this.getCurrentUser();
    const lead = await this.leadRepository.findOne({
      where: { id: leadId, organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead #${leadId} not found`);
    }

    if (dto.action === 'create_task') {
      const title =
        dto.params?.title ||
        `Follow up with ${lead.leadName} (${lead.companyName || 'Inbound Lead'})`;
      const priority = dto.params?.priority || 'high';
      const type = dto.params?.type || 'Call';
      const dueOn = dto.params?.dueOn
        ? new Date(dto.params.dueOn)
        : new Date(Date.now() + 24 * 60 * 60 * 1000);
      const note =
        dto.params?.note ||
        `AI Copilot scheduled follow-up. Lead status: ${lead.status}, Temperature: ${lead.leadTemperature}.`;

      const task = this.crmTaskRepository.create({
        organizationId,
        title,
        type,
        priority,
        assignedTo: userId,
        dueOn,
        note,
        status: TaskStatusEnum.PENDING,
      });
      const savedTask = await this.crmTaskRepository.save(task);

      await this.activityService.create({
        organizationId,
        trackableId: lead.id,
        trackableType: ActivityTrackableType.LEAD,
        action: ActivityActionType.CREATE,
        parameters: {
          taskTitle: title,
          priority,
          dueOn: dueOn.toISOString(),
          type,
        },
        ownerId: userId,
      });

      const confirmationMsg = `⚡ **Follow-Up Task Scheduled**\n- **Title:** ${title}\n- **Due:** ${dueOn.toLocaleDateString()} at ${dueOn.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}\n- **Priority:** ${priority.toUpperCase()}\n- **Assigned:** To your queue`;
      await this.conversationRepository.save({
        organizationId,
        leadId,
        userId: null,
        role: MessageRole.AGENT,
        content: confirmationMsg,
      });

      return {
        success: true,
        action: 'create_task',
        taskId: savedTask.id,
        message: 'Follow-up task scheduled successfully.',
      };
    }

    if (dto.action === 'send_whatsapp') {
      if (!lead.phone) {
        throw new BadRequestException(
          `Lead #${leadId} does not have a phone number recorded.`,
        );
      }

      const body =
        dto.params?.body ||
        dto.params?.message ||
        `Hi ${lead.firstName || lead.leadName}, this is Sales Team from Rhinover. I saw your inquiry and wanted to quickly connect regarding your requirements. Are you available for a quick 2-minute sync?`;

      await this.whatsAppService.sendMessage({
        toNumber: lead.phone,
        body,
        leadId: lead.id,
      });

      const confirmationMsg = `💬 **WhatsApp Message Dispatched to ${lead.phone}**\n"${body}"`;
      await this.conversationRepository.save({
        organizationId,
        leadId,
        userId: null,
        role: MessageRole.AGENT,
        content: confirmationMsg,
      });

      return {
        success: true,
        action: 'send_whatsapp',
        message: `WhatsApp message sent to ${lead.phone}.`,
      };
    }

    if (dto.action === 'update_lead') {
      const allowedKeys = [
        'leadTemperature',
        'status',
        'jobTitle',
        'companyName',
        'industry',
      ];
      const updateData: Record<string, any> = {};
      if (dto.params) {
        for (const key of allowedKeys) {
          if (dto.params[key] !== undefined) {
            updateData[key] = dto.params[key];
          }
        }
      }

      if (Object.keys(updateData).length === 0) {
        throw new BadRequestException('No valid lead fields provided to update.');
      }

      await this.leadRepository.update({ id: leadId, organizationId }, updateData);

      await this.activityService.create({
        organizationId,
        trackableId: lead.id,
        trackableType: ActivityTrackableType.LEAD,
        action: ActivityActionType.UPDATE,
        parameters: updateData,
        ownerId: userId,
      });

      const confirmationMsg = `🔥 **Lead Record Updated**\n${Object.entries(updateData)
        .map(([k, v]) => `- **${k}:** ${v}`)
        .join('\n')}`;
      await this.conversationRepository.save({
        organizationId,
        leadId,
        userId: null,
        role: MessageRole.AGENT,
        content: confirmationMsg,
      });

      return {
        success: true,
        action: 'update_lead',
        message: 'Lead updated successfully.',
      };
    }

    if (dto.action === 'add_timeline_note') {
      const noteContent = dto.params?.note || dto.params?.content;
      if (!noteContent) {
        throw new BadRequestException('Note content is required.');
      }

      const note = this.noteRepository.create({
        organizationId,
        note: noteContent,
        createdByUser: { id: userId } as any,
      });
      const savedNote = await this.noteRepository.save(note);

      await this.activityService.create({
        organizationId,
        trackableId: lead.id,
        trackableType: ActivityTrackableType.LEAD,
        action: ActivityActionType.MANUAL_ENTRY,
        parameters: { note: noteContent },
        ownerId: userId,
      });

      const confirmationMsg = `📝 **Strategy Note Added to Timeline**\n"${noteContent}"`;
      await this.conversationRepository.save({
        organizationId,
        leadId,
        userId: null,
        role: MessageRole.AGENT,
        content: confirmationMsg,
      });

      return {
        success: true,
        action: 'add_timeline_note',
        noteId: savedNote.id,
        message: 'Note logged to lead timeline.',
      };
    }

    throw new BadRequestException(`Unsupported action: ${dto.action}`);
  }

  /**
   * Handle rep clarification response
   */
  async answerClarification(leadId: number, dto: ClarifyDto): Promise<void> {
    const { organizationId, id: userId } = this.getCurrentUser();

    if (dto.field && dto.value) {
      await this.leadRepository.update(
        { id: leadId, organizationId },
        { [dto.field]: dto.value },
      );

      await this.factRepository.save({
        organizationId,
        leadId,
        field: dto.field,
        value: dto.value,
        source: 'agent.clarification',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
        decidedByUserId: userId,
        decidedAt: new Date(),
      });
    }

    await this.conversationRepository.save({
      organizationId,
      leadId,
      userId,
      role: MessageRole.USER,
      content: `Selected clarification: ${dto.optionId} (${dto.value || ''})`,
    });
  }

  /**
   * Sweep blank facts: fills any empty lead fields that have confirmed suggestions
   */
  async sweepBlankFacts(): Promise<number> {
    const pendingFacts = await this.factRepository.find({
      where: { status: FactStatus.ACCEPTED },
      take: 200,
    });

    let updatedCount = 0;
    for (const fact of pendingFacts) {
      if (fact.leadId && fact.field) {
        const lead = await this.leadRepository.findOne({
          where: { id: fact.leadId, organizationId: fact.organizationId },
        });
        if (lead && !(lead as any)[fact.field]) {
          await this.leadRepository.update(
            { id: lead.id, organizationId: lead.organizationId },
            { [fact.field]: fact.value },
          );
          updatedCount++;
        }
      }
    }
    return updatedCount;
  }

  /**
   * Retrieves customer organization AI configuration (with masked key for safety)
   */
  async getAiSettings(): Promise<{
    provider: string;
    model: string;
    baseUrl?: string | null;
    enabled: boolean;
    hasKey: boolean;
    maskedKey: string | null;
  }> {
    const { organizationId } = this.getCurrentUser();
    const settings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });

    if (!settings) {
      return {
        provider: 'openai',
        model: 'gpt-4o-mini',
        baseUrl: null,
        enabled: false,
        hasKey: false,
        maskedKey: null,
      };
    }

    const maskedKey = settings.apiKey
      ? settings.apiKey.length > 8
        ? `${settings.apiKey.slice(0, 4)}••••${settings.apiKey.slice(-4)}`
        : '••••••••'
      : null;

    return {
      provider: settings.provider,
      model: settings.model,
      baseUrl: settings.baseUrl,
      enabled: settings.enabled,
      hasKey: !!settings.apiKey,
      maskedKey,
    };
  }

  /**
   * Updates or saves customer organization AI configuration
   */
  async updateAiSettings(dto: UpdateAiSettingsDto) {
    const { organizationId } = this.getCurrentUser();
    let settings = await this.aiSettingsRepository.findOne({
      where: { organizationId },
    });

    if (!settings) {
      settings = this.aiSettingsRepository.create({
        organizationId,
        provider: dto.provider,
        apiKey: dto.apiKey,
        model: dto.model,
        baseUrl: dto.baseUrl,
        enabled: dto.enabled ?? true,
      });
    } else {
      settings.provider = dto.provider;
      if (dto.apiKey) settings.apiKey = dto.apiKey;
      settings.model = dto.model;
      if (dto.baseUrl !== undefined) settings.baseUrl = dto.baseUrl;
      if (dto.enabled !== undefined) settings.enabled = dto.enabled;
    }

    const saved = await this.aiSettingsRepository.save(settings);
    return {
      provider: saved.provider,
      model: saved.model,
      baseUrl: saved.baseUrl,
      enabled: saved.enabled,
      hasKey: !!saved.apiKey,
    };
  }

  /**
   * Tests a candidate AI API key before saving
   */
  async testAiKey(dto: TestAiKeyDto) {
    return this.llmService.testKey(dto);
  }
}
