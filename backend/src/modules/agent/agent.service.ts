import {
  Injectable,
  Logger,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository, DeepPartial } from 'typeorm';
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
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { WebEvent } from '../sdk/entities/web-event.entity';
import { Task as CrmTask } from '../tasks/entities/task.entity';
import { TaskAssociation } from '../tasks/entities/task-association.entity';
import { TrackableType as TaskTrackableType } from '../tasks/enums/trackable-type.enum';
import { Status as TaskStatusEnum } from '../tasks/enums/status.enum';
import { Note } from '../notes/entities/note.entity';
import { NoteAssociation } from '../notes/entities/note-association.entity';
import { TrackableType as NoteTrackableType } from '../notes/enums/trackable-type.enum';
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

export type RecordType = 'lead' | 'contact' | 'company' | 'deal';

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
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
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
   * Retrieves or auto-synthesizes an Executive Brief for any CRM record
   */
  async getRecordBrief(
    recordType: RecordType,
    recordId: number,
  ): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    const where: any = { organizationId };
    if (recordType === 'lead') where.leadId = recordId;
    else if (recordType === 'contact') where.contactId = recordId;
    else if (recordType === 'company') where.companyId = recordId;
    else if (recordType === 'deal') where.dealId = recordId;

    let brief = await this.briefRepository.findOne({
      where,
      order: { createdAt: 'DESC' },
    });

    if (!brief) {
      brief = await this.generateRecordBrief(recordType, recordId);
    }
    return brief;
  }

  /**
   * Retrieves or auto-synthesizes an Executive Brief for a Lead
   */
  async getLeadBrief(leadId: number): Promise<ContactBrief> {
    return this.getRecordBrief('lead', leadId);
  }

  /**
   * Polymorphic brief generation entrypoint
   */
  async generateRecordBrief(
    recordType: RecordType,
    recordId: number,
  ): Promise<ContactBrief> {
    if (recordType === 'lead') return this.generateLeadBrief(recordId);
    if (recordType === 'contact') return this.generateContactBrief(recordId);
    if (recordType === 'company') return this.generateCompanyBrief(recordId);
    if (recordType === 'deal') return this.generateDealBrief(recordId);
    throw new BadRequestException(`Unsupported record type: ${recordType}`);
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
   * Synthesizes a structured intelligence brief for a Contact
   */
  async generateContactBrief(contactId: number): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    const contact = await this.contactRepository.findOne({
      where: { id: contactId, organizationId },
      relations: ['company', 'owner'],
    });

    if (!contact) {
      throw new NotFoundException(`Contact #${contactId} not found`);
    }

    const contactName = `${contact.firstName || ''} ${contact.lastName || ''}`.trim() || 'Contact';
    const company = contact.companyName || contact.company?.name || 'Independent Account';
    const role = contact.jobTitle || 'Key Stakeholder';
    const status = contact.contactStatus || 'Active';
    const email = contact.email || 'N/A';
    const phone = contact.contactNumber || 'N/A';

    let summary = `${contactName} is an active stakeholder serving as ${role} at ${company}. Currently marked as ${status}.`;
    let companyOverview = `${company} is an active account linked to ${contactName}. Location: ${contact.city || contact.country || 'Global'}.`;
    let talkingPoints = [
      `Engage ${contactName} on high-priority organizational initiatives at ${company}.`,
      `Verify communication preferences between direct mobile (${phone}) and email (${email}).`,
      `Explore mutual alignment on timeline milestones and procurement requirements.`,
    ];
    let painPoints = [
      `Need for streamlined cross-departmental coordination at ${company}.`,
      `Managing response velocity across distributed team members.`,
    ];
    let recommendedAction = `Schedule direct discovery check-in to confirm decision-making timeline.`;
    let modelName = 'rhinover-heuristic-v1';

    const aiSettings = await this.aiSettingsRepository.findOne({ where: { organizationId } });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const prompt = `Synthesize an executive intelligence brief for this B2B Contact:
Name: ${contactName}
Job Title: ${role}
Company: ${company}
Status: ${status}
Department: ${contact.department || 'N/A'}
Email: ${email}
Phone: ${phone}
Location: ${contact.city || ''} ${contact.country || ''}

Return a JSON object with:
- "summary": string (concise 2-sentence executive summary)
- "companyOverview": string (brief context of their organization)
- "talkingPoints": string[] (3 tailored talking points)
- "painPoints": string[] (2-3 business pain points)
- "recommendedAction": string (actionable recommendation for the account rep)`;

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
        this.logger.warn(`AI contact brief failed, using fallback: ${err.message}`);
      }
    }

    const brief = this.briefRepository.create({
      organizationId,
      contactId,
      summary,
      companyOverview,
      talkingPoints,
      painPoints,
      recentInteractions: `Stakeholder profile created. Status: ${status}. Associated with ${company}.`,
      recommendedAction,
      generatedByModel: modelName,
    });
    const savedBrief = await this.briefRepository.save(brief);

    // Seed initial grounded facts
    const factsCount = await this.factRepository.count({ where: { contactId, organizationId } });
    if (factsCount === 0) {
      const initialFacts = [
        { field: 'jobTitle', value: role, source: 'crm.contact_record', tier: EvidenceTier.STRONG },
        { field: 'companyName', value: company, source: 'crm.contact_record', tier: EvidenceTier.STRONG },
        contact.email ? { field: 'email', value: contact.email, source: 'crm.email_verified', tier: EvidenceTier.STRONG } : null,
        contact.contactNumber ? { field: 'contactNumber', value: contact.contactNumber, source: 'crm.phone_record', tier: EvidenceTier.STRONG } : null,
        contact.city ? { field: 'city', value: contact.city, source: 'crm.location', tier: EvidenceTier.MODERATE } : null,
      ].filter(Boolean) as { field: string; value: string; source: string; tier: EvidenceTier }[];

      for (const f of initialFacts) {
        await this.factRepository.save(this.factRepository.create({
          organizationId,
          contactId,
          field: f.field,
          value: f.value,
          source: f.source,
          evidenceTier: f.tier,
          status: FactStatus.ACCEPTED,
        }));
      }
    }

    return savedBrief;
  }

  /**
   * Synthesizes a structured intelligence brief for a Company
   */
  async generateCompanyBrief(companyId: number): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    const company = await this.companyRepository.findOne({
      where: { id: companyId, organizationId },
      relations: ['owner'],
    });

    if (!company) {
      throw new NotFoundException(`Company #${companyId} not found`);
    }

    const name = company.name || 'Company Account';
    const domain = company.domain || 'N/A';
    const industry = company.industry || 'Technology / Enterprise';
    const employeeSize = company.employeeSize || '20-100 employees';
    const tier = company.accountTier || 'Standard';
    const segment = company.targetSegment || 'Mid-Market';

    let summary = `${name} is an enterprise account in the ${industry} space (${segment}, ${tier}). Headquartered in ${company.city || company.country || 'Global'} with estimated team size of ${employeeSize}.`;
    let companyOverview = `${name} operates domain ${domain}. Strategic status: ${company.strategicLogo ? 'Strategic Tier 1 Logo' : 'Commercial Account'}.`;
    let talkingPoints = [
      `Review account-level utilization and pipeline opportunities across ${name}.`,
      `Align with key executive sponsors on digital transformation and CRM unification goals.`,
      `Demonstrate ROI on speed-to-lead automation for their regional sales teams.`,
    ];
    let painPoints = [
      `Siloed communication across regional sales reps.`,
      `Scaling lead qualification and attribution tracking as team expands.`,
    ];
    let recommendedAction = `Audit associated contacts and open deals to prepare executive quarterly account plan.`;
    let modelName = 'rhinover-heuristic-v1';

    const aiSettings = await this.aiSettingsRepository.findOne({ where: { organizationId } });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const prompt = `Synthesize an account intelligence brief for this B2B Company:
Company: ${name}
Domain: ${domain}
Industry: ${industry}
Employee Size: ${employeeSize}
Target Segment: ${segment}
Tier: ${tier}
Location: ${company.city || ''} ${company.state || ''} ${company.country || ''}
Strategic Logo: ${company.strategicLogo ? 'Yes' : 'No'}

Return a JSON object with:
- "summary": string (concise 2-sentence executive summary)
- "companyOverview": string (brief description of company market standing)
- "talkingPoints": string[] (3 account expansion talking points)
- "painPoints": string[] (2-3 operational/scale bottlenecks)
- "recommendedAction": string (strategic next action for account executive)`;

        const aiData = await this.llmService.generateJson<{
          summary?: string;
          companyOverview?: string;
          talkingPoints?: string[];
          painPoints?: string[];
          recommendedAction?: string;
        }>(prompt, 'You are an elite B2B Strategic Account Intelligence AI Agent for Rhinover CRM.', config);

        if (aiData && aiData.summary) {
          summary = aiData.summary;
          if (aiData.companyOverview) companyOverview = aiData.companyOverview;
          if (aiData.talkingPoints?.length) talkingPoints = aiData.talkingPoints;
          if (aiData.painPoints?.length) painPoints = aiData.painPoints;
          if (aiData.recommendedAction) recommendedAction = aiData.recommendedAction;
          modelName = `${config.provider}/${config.model}`;
        }
      } catch (err: any) {
        this.logger.warn(`AI company brief failed, using fallback: ${err.message}`);
      }
    }

    const brief = this.briefRepository.create({
      organizationId,
      companyId,
      summary,
      companyOverview,
      talkingPoints,
      painPoints,
      recentInteractions: `Account profile active for ${name}. Tier: ${tier}.`,
      recommendedAction,
      generatedByModel: modelName,
    });
    const savedBrief = await this.briefRepository.save(brief);

    // Seed initial grounded facts
    const factsCount = await this.factRepository.count({ where: { companyId, organizationId } });
    if (factsCount === 0) {
      const initialFacts = [
        { field: 'domain', value: domain, source: 'crm.company_domain', tier: EvidenceTier.STRONG },
        { field: 'industry', value: industry, source: 'crm.company_industry', tier: EvidenceTier.STRONG },
        company.employeeSize ? { field: 'employeeSize', value: company.employeeSize, source: 'crm.firmographics', tier: EvidenceTier.MODERATE } : null,
        company.targetSegment ? { field: 'targetSegment', value: company.targetSegment, source: 'crm.segmentation', tier: EvidenceTier.STRONG } : null,
        company.city ? { field: 'city', value: company.city, source: 'crm.headquarters', tier: EvidenceTier.MODERATE } : null,
      ].filter(Boolean) as { field: string; value: string; source: string; tier: EvidenceTier }[];

      for (const f of initialFacts) {
        await this.factRepository.save(this.factRepository.create({
          organizationId,
          companyId,
          field: f.field,
          value: f.value,
          source: f.source,
          evidenceTier: f.tier,
          status: FactStatus.ACCEPTED,
        }));
      }
    }

    return savedBrief;
  }

  /**
   * Synthesizes a structured intelligence brief for a Deal
   */
  async generateDealBrief(dealId: number): Promise<ContactBrief> {
    const { organizationId } = this.getCurrentUser();
    const deal = await this.dealRepository.findOne({
      where: { id: dealId, organizationId },
      relations: ['stage', 'pipeline', 'dealCompanies', 'dealContacts'],
    });

    if (!deal) {
      throw new NotFoundException(`Deal #${dealId} not found`);
    }

    const dealName = deal.name || 'Sales Opportunity';
    const amountStr = `${deal.currency || 'USD'} ${Number(deal.amount || 0).toLocaleString()}`;
    const stageName = deal.stage?.name || 'In Progress';
    const pipelineName = deal.pipeline?.name || 'Sales Pipeline';
    const prob = deal.probability || 50;
    const dwell = deal.stageDwellStatus || 'HEALTHY';

    let summary = `Deal "${dealName}" is currently in ${stageName} (${pipelineName}) valued at ${amountStr} with ${prob}% win probability. Stage dwell health is ${dwell}.`;
    let companyOverview = `Opportunity tracking in pipeline ${pipelineName}. SLA Status: ${deal.slaStatus || 'HEALTHY'}. Expected close timeline actively monitored.`;
    let talkingPoints = [
      `Confirm buyer criteria required to advance from ${stageName} to the next stage.`,
      `Reiterate business case and ROI metrics justifying the ${amountStr} contract investment.`,
      `Identify any outstanding legal, compliance, or security procurement hurdles.`,
    ];
    let painPoints = [
      `Budget sign-off dependencies with economic decision makers.`,
      `Evaluation delay risk if stage dwell exceeds standard threshold.`,
    ];
    let recommendedAction = `Verify champion buy-in and schedule closing review meeting with decision makers.`;
    let modelName = 'rhinover-heuristic-v1';

    const aiSettings = await this.aiSettingsRepository.findOne({ where: { organizationId } });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const prompt = `Synthesize an opportunity closing brief for this B2B Deal:
Deal Name: ${dealName}
Amount: ${amountStr}
Pipeline: ${pipelineName}
Stage: ${stageName}
Win Probability: ${prob}%
Stage Dwell Status: ${dwell}
SLA Health: ${deal.slaStatus || 'HEALTHY'}

Return a JSON object with:
- "summary": string (concise 2-sentence executive summary of deal health)
- "companyOverview": string (deal context & pipeline positioning)
- "talkingPoints": string[] (3 objection-handling & stage-advancement talking points)
- "painPoints": string[] (2 deal stalling risks)
- "recommendedAction": string (high-impact closing action for sales executive)`;

        const aiData = await this.llmService.generateJson<{
          summary?: string;
          companyOverview?: string;
          talkingPoints?: string[];
          painPoints?: string[];
          recommendedAction?: string;
        }>(prompt, 'You are an elite B2B Deal Closing AI Agent for Rhinover CRM.', config);

        if (aiData && aiData.summary) {
          summary = aiData.summary;
          if (aiData.companyOverview) companyOverview = aiData.companyOverview;
          if (aiData.talkingPoints?.length) talkingPoints = aiData.talkingPoints;
          if (aiData.painPoints?.length) painPoints = aiData.painPoints;
          if (aiData.recommendedAction) recommendedAction = aiData.recommendedAction;
          modelName = `${config.provider}/${config.model}`;
        }
      } catch (err: any) {
        this.logger.warn(`AI deal brief failed, using fallback: ${err.message}`);
      }
    }

    const brief = this.briefRepository.create({
      organizationId,
      dealId,
      summary,
      companyOverview,
      talkingPoints,
      painPoints,
      recentInteractions: `Deal in stage ${stageName}. Valuation: ${amountStr}.`,
      recommendedAction,
      generatedByModel: modelName,
    });
    const savedBrief = await this.briefRepository.save(brief);

    // Seed initial grounded facts
    const factsCount = await this.factRepository.count({ where: { dealId, organizationId } });
    if (factsCount === 0) {
      const initialFacts = [
        { field: 'amount', value: String(deal.amount || 0), source: 'crm.deal_valuation', tier: EvidenceTier.STRONG },
        { field: 'currency', value: deal.currency || 'USD', source: 'crm.deal_currency', tier: EvidenceTier.STRONG },
        { field: 'probability', value: `${prob}%`, source: 'crm.stage_probability', tier: EvidenceTier.MODERATE },
        { field: 'stage', value: stageName, source: 'crm.pipeline_stage', tier: EvidenceTier.STRONG },
      ];

      for (const f of initialFacts) {
        await this.factRepository.save(this.factRepository.create({
          organizationId,
          dealId,
          field: f.field,
          value: f.value,
          source: f.source,
          evidenceTier: f.tier,
          status: FactStatus.ACCEPTED,
        }));
      }
    }

    return savedBrief;
  }

  /**
   * Gets all facts for any CRM record
   */
  async getRecordFacts(
    recordType: RecordType,
    recordId: number,
  ): Promise<{
    accepted: ContactFact[];
    pending: ContactFact[];
    rejected: ContactFact[];
  }> {
    const { organizationId } = this.getCurrentUser();
    const where: any = { organizationId };
    if (recordType === 'lead') where.leadId = recordId;
    else if (recordType === 'contact') where.contactId = recordId;
    else if (recordType === 'company') where.companyId = recordId;
    else if (recordType === 'deal') where.dealId = recordId;

    const facts = await this.factRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });

    return {
      accepted: facts.filter((f) => f.status === FactStatus.ACCEPTED),
      pending: facts.filter((f) => f.status === FactStatus.PENDING),
      rejected: facts.filter((f) => f.status === FactStatus.REJECTED),
    };
  }

  /**
   * Gets all facts for a Lead (backwards compatibility)
   */
  async getLeadFacts(leadId: number) {
    return this.getRecordFacts('lead', leadId);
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

    // If accepted, update the corresponding field on the specific record
    if (dto.status === FactStatus.ACCEPTED) {
      if (fact.leadId) {
        const allowed = ['jobTitle', 'phone', 'website', 'companyName', 'industry', 'city', 'country'];
        if (allowed.includes(fact.field)) {
          await this.leadRepository.update({ id: fact.leadId, organizationId }, { [fact.field]: fact.value });
        }
      } else if (fact.contactId) {
        const allowed = ['jobTitle', 'contactNumber', 'email', 'department', 'companyName', 'city', 'state', 'country', 'contactStatus'];
        if (allowed.includes(fact.field)) {
          await this.contactRepository.update({ id: fact.contactId, organizationId }, { [fact.field]: fact.value });
        }
      } else if (fact.companyId) {
        const allowed = ['domain', 'industry', 'city', 'state', 'country', 'employeeSize', 'targetSegment', 'accountTier'];
        if (allowed.includes(fact.field)) {
          await this.companyRepository.update({ id: fact.companyId, organizationId }, { [fact.field]: fact.value });
        }
      } else if (fact.dealId) {
        const allowed = ['amount', 'currency', 'probability'];
        if (allowed.includes(fact.field)) {
          await this.dealRepository.update({ id: fact.dealId, organizationId }, { [fact.field]: fact.value });
        }
      }
    }

    return saved;
  }

  /**
   * Get chat transcript for any record
   */
  async getRecordChat(
    recordType: RecordType,
    recordId: number,
  ): Promise<AgentConversation[]> {
    const { organizationId } = this.getCurrentUser();
    const where: any = { organizationId };
    if (recordType === 'lead') where.leadId = recordId;
    else if (recordType === 'contact') where.contactId = recordId;
    else if (recordType === 'company') where.companyId = recordId;
    else if (recordType === 'deal') where.dealId = recordId;

    return this.conversationRepository.find({
      where,
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Get chat transcript for a lead (legacy)
   */
  async getLeadChat(leadId: number): Promise<AgentConversation[]> {
    return this.getRecordChat('lead', leadId);
  }

  /**
   * Chat with the record agent polymorphically
   */
  async chatWithRecordAgent(
    recordType: RecordType,
    recordId: number,
    message: string,
  ): Promise<AgentConversation> {
    const { organizationId, id: userId } = this.getCurrentUser();

    // 1. Save user turn
    const userTurn: any = {
      organizationId,
      userId,
      role: MessageRole.USER,
      content: message,
    };
    if (recordType === 'lead') userTurn.leadId = recordId;
    else if (recordType === 'contact') userTurn.contactId = recordId;
    else if (recordType === 'company') userTurn.companyId = recordId;
    else if (recordType === 'deal') userTurn.dealId = recordId;
    await this.conversationRepository.save(this.conversationRepository.create(userTurn));

    // 2. Synthesize agent turn
    const brief = await this.getRecordBrief(recordType, recordId);
    let agentReply = '';

    const aiSettings = await this.aiSettingsRepository.findOne({ where: { organizationId } });
    const config = this.llmService.resolveConfig(aiSettings);

    if (config.provider !== 'none') {
      try {
        const systemPrompt = `You are the AI Sales Copilot in Rhinover CRM.
Context:
- Record Type: ${recordType.toUpperCase()} #${recordId}
- Overview: ${brief.summary}
- Strategic Background: ${brief.companyOverview || 'N/A'}
- Recommended Action: ${brief.recommendedAction || 'N/A'}

Guidelines:
- Answer the sales representative directly and concisely.
- If asked to draft an email or message, write high-converting, professional, tailored copy.
- If asked for pitch angles, objection handling, or next steps, provide 2-3 specific actionable bullets.
- Ready to use without filler.`;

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
        agentReply = `**Draft Outreach Email:**\n\n**Subject:** Strategic follow-up regarding our discussion\n\nHi,\n\nI wanted to follow up on our previous conversation and confirm our timeline milestones.\n\nTeams using Rhinover typically achieve a 40% reduction in deal cycle times with automated workflow orchestration.\n\nDo you have 10 minutes this Thursday for a quick progress sync?\n\nBest regards,\nSales Team`;
      } else if (lower.includes('pitch') || lower.includes('talking point') || lower.includes('say')) {
        agentReply = `**Strategic Pitch Angles:**\n1. **Value Focus:** Emphasize rapid time-to-value and reduced operating friction.\n2. **Strategic Fit:** Reference: "${brief.summary}".\n3. **Clear Next Step:** Propose: "${brief.recommendedAction}".`;
      } else {
        agentReply = `I've analyzed the ${recordType} record.\n\nKey recommendation: ${brief.recommendedAction}\n\nYou can ask me to draft an email, generate pitch talking points, or review verified facts.`;
      }
    }

    const agentTurn: any = {
      organizationId,
      userId: null,
      role: MessageRole.AGENT,
      content: agentReply,
    };
    if (recordType === 'lead') agentTurn.leadId = recordId;
    else if (recordType === 'contact') agentTurn.contactId = recordId;
    else if (recordType === 'company') agentTurn.companyId = recordId;
    else if (recordType === 'deal') agentTurn.dealId = recordId;

    return (await this.conversationRepository.save(
      agentTurn as DeepPartial<AgentConversation>,
    )) as AgentConversation;
  }

  /**
   * Chat with lead agent (legacy)
   */
  async chatWithLeadAgent(leadId: number, message: string): Promise<AgentConversation> {
    return this.chatWithRecordAgent('lead', leadId, message);
  }

  /**
   * Executes a CRM action requested by the rep or agent on any record
   */
  async executeRecordCrmAction(
    recordType: RecordType,
    recordId: number,
    dto: ExecuteActionDto,
  ) {
    if (recordType === 'lead') {
      return this.executeCrmAction(recordId, dto);
    }

    const { organizationId, id: userId } = this.getCurrentUser();

    if (dto.action === 'create_task') {
      const title = dto.params?.title || `Follow up on ${recordType} #${recordId}`;
      const priority = dto.params?.priority || 'high';
      const type = dto.params?.type || 'Call';
      const dueOn = dto.params?.dueOn ? new Date(dto.params.dueOn) : new Date(Date.now() + 24 * 60 * 60 * 1000);
      const note = dto.params?.note || `AI Copilot scheduled follow-up on ${recordType}.`;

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

      let trackableType: TaskTrackableType = TaskTrackableType.CONTACT;
      if (recordType === 'company') trackableType = TaskTrackableType.COMPANY;
      else if (recordType === 'deal') trackableType = TaskTrackableType.DEAL;

      await this.taskAssociationRepository.save({
        taskId: savedTask.id,
        trackableId: recordId,
        trackableType,
      });

      const confirmationMsg = `⚡ **Follow-Up Task Scheduled**\n- **Title:** ${title}\n- **Due:** ${dueOn.toLocaleDateString()}\n- **Priority:** ${priority.toUpperCase()}\n- **Associated:** ${recordType.toUpperCase()} #${recordId}`;
      const convData: any = { organizationId, role: MessageRole.AGENT, content: confirmationMsg };
      if (recordType === 'contact') convData.contactId = recordId;
      else if (recordType === 'company') convData.companyId = recordId;
      else if (recordType === 'deal') convData.dealId = recordId;
      await this.conversationRepository.save(this.conversationRepository.create(convData));

      return { success: true, action: 'create_task', taskId: savedTask.id, message: 'Follow-up task scheduled successfully.' };
    }

    if (dto.action === 'send_whatsapp') {
      let phone = '';
      if (recordType === 'contact') {
        const contact = await this.contactRepository.findOne({ where: { id: recordId, organizationId } });
        phone = contact?.contactNumber || '';
      }

      if (!phone) {
        throw new BadRequestException(`${recordType} #${recordId} does not have a phone number recorded.`);
      }

      const body = dto.params?.body || dto.params?.message || `Hi, following up from Rhinover CRM. Let me know when you have 2 minutes to connect.`;
      await this.whatsAppService.sendMessage({ toNumber: phone, body });

      const confirmationMsg = `💬 **WhatsApp Message Dispatched to ${phone}**\n"${body}"`;
      const convData: any = { organizationId, role: MessageRole.AGENT, content: confirmationMsg };
      if (recordType === 'contact') convData.contactId = recordId;
      else if (recordType === 'company') convData.companyId = recordId;
      else if (recordType === 'deal') convData.dealId = recordId;
      await this.conversationRepository.save(this.conversationRepository.create(convData));

      return { success: true, action: 'send_whatsapp', message: `WhatsApp message sent to ${phone}.` };
    }

    if (dto.action === 'add_timeline_note') {
      const noteContent = dto.params?.note || dto.params?.content;
      if (!noteContent) throw new BadRequestException('Note content is required.');

      const note = this.noteRepository.create({
        organizationId,
        note: noteContent,
        createdByUser: { id: userId } as any,
      });
      const savedNote = await this.noteRepository.save(note);

      let noteTrackableType: NoteTrackableType = NoteTrackableType.CONTACT;
      if (recordType === 'company') noteTrackableType = NoteTrackableType.COMPANY;
      else if (recordType === 'deal') noteTrackableType = NoteTrackableType.DEAL;

      await this.noteAssociationRepository.save({
        noteId: savedNote.id,
        trackableId: recordId,
        trackableType: noteTrackableType,
      });

      const confirmationMsg = `📝 **Strategy Note Added to Timeline**\n"${noteContent}"`;
      const convData: any = { organizationId, role: MessageRole.AGENT, content: confirmationMsg };
      if (recordType === 'contact') convData.contactId = recordId;
      else if (recordType === 'company') convData.companyId = recordId;
      else if (recordType === 'deal') convData.dealId = recordId;
      await this.conversationRepository.save(this.conversationRepository.create(convData));

      return { success: true, action: 'add_timeline_note', noteId: savedNote.id, message: 'Note logged to timeline.' };
    }

    throw new BadRequestException(`Unsupported action: ${dto.action}`);
  }

  /**
   * Executes a CRM action requested by the rep or agent on a lead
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
   * Handle rep clarification response on any record
   */
  async answerRecordClarification(
    recordType: RecordType,
    recordId: number,
    dto: ClarifyDto,
  ): Promise<void> {
    if (recordType === 'lead') {
      return this.answerClarification(recordId, dto);
    }
    const { organizationId, id: userId } = this.getCurrentUser();
    if (dto.field && dto.value) {
      if (recordType === 'contact') {
        await this.contactRepository.update({ id: recordId, organizationId }, { [dto.field]: dto.value });
      } else if (recordType === 'company') {
        await this.companyRepository.update({ id: recordId, organizationId }, { [dto.field]: dto.value });
      } else if (recordType === 'deal') {
        await this.dealRepository.update({ id: recordId, organizationId }, { [dto.field]: dto.value });
      }

      const factData: any = {
        organizationId,
        field: dto.field,
        value: dto.value,
        source: 'agent.clarification',
        evidenceTier: EvidenceTier.STRONG,
        status: FactStatus.ACCEPTED,
        decidedByUserId: userId,
        decidedAt: new Date(),
      };
      if (recordType === 'contact') factData.contactId = recordId;
      else if (recordType === 'company') factData.companyId = recordId;
      else if (recordType === 'deal') factData.dealId = recordId;

      await this.factRepository.save(this.factRepository.create(factData));
    }

    const convData: any = {
      organizationId,
      userId,
      role: MessageRole.USER,
      content: `Selected clarification: ${dto.optionId} (${dto.value || ''})`,
    };
    if (recordType === 'contact') convData.contactId = recordId;
    else if (recordType === 'company') convData.companyId = recordId;
    else if (recordType === 'deal') convData.dealId = recordId;
    await this.conversationRepository.save(this.conversationRepository.create(convData));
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
