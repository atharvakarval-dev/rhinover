import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { OutboundAgentService } from './outbound-agent.service';
import { OutboundCampaign, CampaignStatus } from './entities/outbound-campaign.entity';
import { OutboundProspect, ProspectStatus } from './entities/outbound-prospect.entity';
import { OutboundEmailDraft, DraftStatus } from './entities/outbound-email-draft.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Task as CrmTask } from '../tasks/entities/task.entity';
import { EmailAccount } from '../emails/entities/email-account.entity';
import { ActivityService } from '../activites/activity.service';
import { EmailSenderService } from '../emails/email-sender.service';
import { LlmService } from './llm.service';
import { Auth } from '../../common/enums/auth.enum';

describe('OutboundAgentService (Native Harvey Outbound Agent)', () => {
  let service: OutboundAgentService;

  const mockCurrentUser = {
    id: 1,
    userId: 1,
    organizationId: 10,
    email: 'admin@rhinover.com',
  };

  const mockClsService = {
    get: jest.fn().mockImplementation((key: string) => {
      if (key === Auth.CURRENT_USER) return mockCurrentUser;
      return null;
    }),
  };

  const mockCampaignRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 100, ...dto })),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
    increment: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  const mockProspectRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 200, ...dto })),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  const mockDraftRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 300, ...dto })),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn(),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  const mockAiSettingsRepository = {
    findOne: jest.fn().mockResolvedValue({
      organizationId: 10,
      provider: 'openai',
      apiKey: 'sk-test-key-1234567890',
      model: 'gpt-4o',
      enabled: true,
    }),
  };

  const mockLeadRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 500, ...dto })),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
  };

  const mockCrmTaskRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 600, ...dto })),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
  };

  const mockEmailAccountRepository = {
    findOne: jest.fn().mockResolvedValue({
      id: 1,
      organizationId: 10,
      emailAddress: 'outreach@rhinover.com',
      provider: 'smtp',
      status: 'active',
    }),
  };

  const mockActivityService = {
    create: jest.fn().mockResolvedValue({ id: 700 }),
  };

  const mockEmailSenderService = {
    sendMail: jest.fn().mockResolvedValue({ success: true, messageId: 'msg-123' }),
  };

  const mockLlmService = {
    resolveConfig: jest.fn().mockReturnValue({
      provider: 'openai',
      apiKey: 'sk-test-key-1234567890',
      model: 'gpt-4o',
      enabled: true,
    }),
    complete: jest.fn().mockResolvedValue(`
[EMAIL_1]
SUBJECT: Quick question for Jane
BODY: Hi Jane, noticed Acme Corp is growing fast. Would love to share how we helped others.

[EMAIL_2]
SUBJECT: Re: Quick question for Jane
BODY: Hi Jane, following up with a quick case study on how we 3x reply rates.

[EMAIL_3]
SUBJECT: Closing file - Acme Corp
BODY: Hi Jane, sounds like this is not a priority right now. All the best!
    `),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OutboundAgentService,
        { provide: ClsService, useValue: mockClsService },
        { provide: LlmService, useValue: mockLlmService },
        { provide: getRepositoryToken(OutboundCampaign), useValue: mockCampaignRepository },
        { provide: getRepositoryToken(OutboundProspect), useValue: mockProspectRepository },
        { provide: getRepositoryToken(OutboundEmailDraft), useValue: mockDraftRepository },
        { provide: getRepositoryToken(AgentAiSettings), useValue: mockAiSettingsRepository },
        { provide: getRepositoryToken(Lead), useValue: mockLeadRepository },
        { provide: getRepositoryToken(CrmTask), useValue: mockCrmTaskRepository },
        { provide: getRepositoryToken(EmailAccount), useValue: mockEmailAccountRepository },
        { provide: ActivityService, useValue: mockActivityService },
        { provide: EmailSenderService, useValue: mockEmailSenderService },
      ],
    }).compile();

    service = module.get<OutboundAgentService>(OutboundAgentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createCampaign', () => {
    it('creates an outbound campaign with default settings', async () => {
      const result = await service.createCampaign({
        name: 'SaaS Founders Q4 Outreach',
        targetAudience: 'B2B Founders & VP Sales',
        valueProposition: 'Guaranteed 2-minute Speed-to-Lead with AI Call Assist',
        requireApproval: true,
        maxDailySends: 25,
      });

      expect(mockCampaignRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 10,
          name: 'SaaS Founders Q4 Outreach',
          requireApproval: true,
          maxDailySends: 25,
          status: CampaignStatus.ACTIVE,
        }),
      );
      expect(result).toBeDefined();
    });
  });

  describe('addProspects', () => {
    it('adds new prospects and increments campaign counter', async () => {
      const mockCampaign = {
        id: 100,
        organizationId: 10,
        totalProspects: 0,
      };
      mockCampaignRepository.findOne.mockResolvedValueOnce(mockCampaign);

      const result = await service.addProspects(100, {
        prospects: [
          {
            email: 'jane@acme.com',
            contactName: 'Jane Doe',
            companyName: 'Acme Corp',
            jobTitle: 'VP Sales',
            website: 'https://acme.com',
          },
        ],
      });

      expect(result.success).toBe(true);
      expect(result.addedCount).toBe(1);
      expect(mockProspectRepository.create).toHaveBeenCalled();
      expect(mockCampaignRepository.save).toHaveBeenCalled();
    });
  });

  describe('generateSequences', () => {
    it('generates 3 cold outreach drafts per prospect using tenant BYOK LLM', async () => {
      const mockCampaign = {
        id: 100,
        organizationId: 10,
        name: 'SaaS Outreach',
        targetAudience: 'Founders',
        valueProposition: 'Instant speed to lead',
        requireApproval: true,
      };
      const mockProspects = [
        {
          id: 200,
          campaignId: 100,
          organizationId: 10,
          email: 'jane@acme.com',
          contactName: 'Jane Doe',
          companyName: 'Acme Corp',
          jobTitle: 'CEO',
          status: ProspectStatus.DISCOVERED,
        },
      ];

      mockCampaignRepository.findOne.mockResolvedValueOnce(mockCampaign);
      mockProspectRepository.find.mockResolvedValueOnce(mockProspects);

      const result = await service.generateSequences(100);

      expect(mockLlmService.complete).toHaveBeenCalled();
      expect(result.success).toBe(true);
      expect(result.generatedCount).toBe(1);
      expect(mockDraftRepository.save).toHaveBeenCalledTimes(3);
      expect(mockProspectRepository.save).toHaveBeenCalled();
    });
  });

  describe('Outbox Approvals', () => {
    it('approves a draft and sets status to APPROVED', async () => {
      const mockDraft = {
        id: 300,
        organizationId: 10,
        status: DraftStatus.PENDING_APPROVAL,
      };
      mockDraftRepository.findOne.mockResolvedValueOnce(mockDraft);

      const result = await service.approveDraft(300);

      expect(mockDraftRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: DraftStatus.APPROVED,
        }),
      );
      expect(result.success).toBe(true);
    });

    it('rejects a draft and records status as REJECTED', async () => {
      const mockDraft = {
        id: 300,
        organizationId: 10,
        status: DraftStatus.PENDING_APPROVAL,
      };
      mockDraftRepository.findOne.mockResolvedValueOnce(mockDraft);

      const result = await service.rejectDraft(300);

      expect(mockDraftRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: DraftStatus.REJECTED,
        }),
      );
      expect(result.success).toBe(true);
    });
  });

  describe('processReply (Auto-Deal & Speed-to-Lead SLA)', () => {
    it('converts an interested reply into a Lead, Deal follow-up Task, and cancels remaining drafts', async () => {
      const mockProspect = {
        id: 200,
        campaignId: 100,
        organizationId: 10,
        email: 'jane@acme.com',
        contactName: 'Jane Doe',
        companyName: 'Acme Corp',
        jobTitle: 'CEO',
        phone: '+15551234567',
        leadId: null,
      };
      const mockCampaign = {
        id: 100,
        organizationId: 10,
        totalReplied: 1,
        totalInterested: 0,
      };

      mockProspectRepository.findOne.mockResolvedValueOnce(mockProspect);
      mockCampaignRepository.findOne.mockResolvedValueOnce(mockCampaign);
      // Mock LLM classifying intent as "interested"
      mockLlmService.complete.mockResolvedValueOnce(`
INTENT: interested
SUGGESTED_REPLY: Thanks Jane, happy to hop on Tuesday morning. Let's send a calendar invite!
      `);

      const result = await service.processReply({
        prospectId: 200,
        fromEmail: 'jane@acme.com',
        replyText: 'Yes, this is very timely. Can we hop on a 15-min call Tuesday morning?',
      });

      expect(result.intent).toBe('interested');
      // Lead created
      expect(mockLeadRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 10,
          leadName: 'Jane Doe',
          companyName: 'Acme Corp',
          email: 'jane@acme.com',
          source: 'Harvey Autonomous Outbound',
        }),
      );
      // Speed-to-Lead urgent call task created (< 15 mins)
      expect(mockCrmTaskRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 10,
          title: expect.stringContaining('Outbound Reply SLA: Call Jane Doe'),
          priority: 'urgent',
          type: 'Call',
        }),
      );
      // Activity logged
      expect(mockActivityService.create).toHaveBeenCalled();
      // Future drafts canceled
      expect(mockDraftRepository.update).toHaveBeenCalledWith(
        {
          prospectId: 200,
          organizationId: 10,
          status: DraftStatus.PENDING_APPROVAL,
        },
        { status: DraftStatus.REJECTED },
      );
    });
  });
});
