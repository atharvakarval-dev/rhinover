import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { ConfigService } from '@nestjs/config';
import { AgentService } from './agent.service';
import { LlmService } from './llm.service';
import { ContactFact, FactStatus } from './entities/contact-fact.entity';
import { ContactBrief } from './entities/contact-brief.entity';
import { AgentTask } from './entities/agent-task.entity';
import { AgentConversation, MessageRole } from './entities/agent-conversation.entity';
import { AgentAiSettings } from './entities/agent-ai-settings.entity';
import { Lead } from '../leads/entities/lead.entity';
import { WebEvent } from '../sdk/entities/web-event.entity';
import { Task as CrmTask } from '../tasks/entities/task.entity';
import { TaskAssociation } from '../tasks/entities/task-association.entity';
import { Note } from '../notes/entities/note.entity';
import { NoteAssociation } from '../notes/entities/note-association.entity';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { ActivityService } from '../activites/activity.service';

describe('AgentService (BYOK & Actionable CRM Copilot)', () => {
  let service: AgentService;

  const mockLead = {
    id: 42,
    organizationId: 1,
    leadName: 'Jane Doe',
    firstName: 'Jane',
    lastName: 'Doe',
    phone: '+15551234567',
    companyName: 'Acme Corp',
    jobTitle: 'VP of Growth',
    industry: 'SaaS',
    source: 'Website Inbound',
    leadTemperature: 'WARM',
    status: 'NEW',
  };

  const mockLeadRepository = {
    findOne: jest.fn().mockImplementation(({ where }) => {
      if (where.id === 42) return Promise.resolve(mockLead);
      return Promise.resolve(null);
    }),
    update: jest.fn().mockResolvedValue({ affected: 1 }),
  };

  const mockAiSettingsRepository = {
    findOne: jest.fn().mockResolvedValue({
      organizationId: 1,
      provider: 'openai',
      apiKey: 'sk-proj-1234567890abcdef',
      model: 'gpt-4o',
      enabled: true,
    }),
    create: jest.fn().mockImplementation((dto) => dto),
    save: jest.fn().mockImplementation((entity) => Promise.resolve(entity)),
  };

  const mockWebEventRepository = {
    find: jest.fn().mockResolvedValue([
      {
        path: '/pricing',
        title: 'Pricing & Plans',
        dwellTimeMs: 45000,
        eventType: 'page_view',
        utmCampaign: 'q4_enterprise_search',
        occurredAt: new Date(),
      },
      {
        path: '/enterprise',
        title: 'Enterprise Scalability',
        dwellTimeMs: 60000,
        eventType: 'page_view',
        occurredAt: new Date(),
      },
    ]),
  };

  const mockBriefRepository = {
    findOne: jest.fn().mockResolvedValue(null),
    create: jest.fn().mockImplementation((brief) => brief),
    save: jest.fn().mockImplementation((brief) => Promise.resolve(brief)),
  };

  const mockConversationRepository = {
    save: jest.fn().mockImplementation((msg) =>
      Promise.resolve({ id: 101, createdAt: new Date(), ...msg }),
    ),
    find: jest.fn().mockResolvedValue([]),
  };

  const mockFactRepository = {
    save: jest.fn().mockImplementation((facts) => Promise.resolve(facts)),
    find: jest.fn().mockResolvedValue([]),
    findOne: jest.fn().mockResolvedValue(null),
    count: jest.fn().mockResolvedValue(0),
  };

  const mockCrmTaskRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 501, ...dto })),
    save: jest.fn().mockImplementation((task) => Promise.resolve(task)),
  };

  const mockNoteRepository = {
    create: jest.fn().mockImplementation((dto) => ({ id: 601, ...dto })),
    save: jest.fn().mockImplementation((note) => Promise.resolve(note)),
  };

  const mockActivityService = {
    create: jest.fn().mockResolvedValue({ id: 701 }),
  };

  const mockWhatsAppService = {
    sendMessage: jest.fn().mockResolvedValue({ id: 801, status: 'sent' }),
  };

  const mockLlmService = {
    resolveConfig: jest.fn().mockReturnValue({
      provider: 'none',
    }),
    complete: jest.fn().mockResolvedValue('Tailored AI response'),
    testKey: jest.fn().mockResolvedValue({ valid: true, message: 'Valid' }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AgentService,
        {
          provide: ClsService,
          useValue: {
            get: () => ({ id: 7, organizationId: 1 }),
          },
        },
        { provide: ConfigService, useValue: { get: () => 'test' } },
        { provide: DataSource, useValue: {} },
        { provide: LlmService, useValue: mockLlmService },
        { provide: getRepositoryToken(ContactFact), useValue: mockFactRepository },
        { provide: getRepositoryToken(ContactBrief), useValue: mockBriefRepository },
        { provide: getRepositoryToken(AgentTask), useValue: {} },
        {
          provide: getRepositoryToken(AgentConversation),
          useValue: mockConversationRepository,
        },
        {
          provide: getRepositoryToken(AgentAiSettings),
          useValue: mockAiSettingsRepository,
        },
        { provide: getRepositoryToken(Lead), useValue: mockLeadRepository },
        { provide: getRepositoryToken(WebEvent), useValue: mockWebEventRepository },
        { provide: getRepositoryToken(CrmTask), useValue: mockCrmTaskRepository },
        { provide: getRepositoryToken(TaskAssociation), useValue: {} },
        { provide: getRepositoryToken(Note), useValue: mockNoteRepository },
        { provide: getRepositoryToken(NoteAssociation), useValue: {} },
        { provide: WhatsAppService, useValue: mockWhatsAppService },
        { provide: ActivityService, useValue: mockActivityService },
      ],
    }).compile();

    service = module.get<AgentService>(AgentService);
  });

  describe('BYOK AI Configuration', () => {
    it('returns masked key for tenant security', async () => {
      const settings = await service.getAiSettings();
      expect(settings.hasKey).toBe(true);
      expect(settings.provider).toBe('openai');
      expect(settings.maskedKey).toContain('••••');
      expect(settings.maskedKey).not.toEqual('sk-proj-1234567890abcdef');
    });

    it('updates tenant AI settings with new provider and model', async () => {
      const res = await service.updateAiSettings({
        provider: 'anthropic',
        apiKey: 'sk-ant-12345678',
        model: 'claude-3-5-sonnet-20241022',
        enabled: true,
      });

      expect(mockAiSettingsRepository.save).toHaveBeenCalled();
      expect(res.provider).toBe('anthropic');
      expect(res.model).toBe('claude-3-5-sonnet-20241022');
    });
  });

  describe('Chat Copilot with Pre-Conversion Web Journey Context', () => {
    it('synthesizes answers grounded in prospect browsing trail and recommendations', async () => {
      const reply = await service.chatWithLeadAgent(42, 'What did this prospect browse?');

      expect(reply).toBeDefined();
      expect(reply.role).toBe(MessageRole.AGENT);
      expect(reply.content).toContain('Pre-Conversion Web Journey');
      expect(reply.content).toContain('Pricing & Plans');
      expect(reply.content).toContain('q4_enterprise_search');
      expect(mockWebEventRepository.find).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { leadId: 42, organizationId: 1 },
        }),
      );
    });
  });

  describe('1-Click Executable CRM Actions', () => {
    it('executes create_task: schedules follow-up task and logs activity', async () => {
      const result = await service.executeCrmAction(42, {
        action: 'create_task',
        params: {
          title: 'SLA Discovery Call with Jane Doe',
          priority: 'urgent',
        },
      });

      expect(result.success).toBe(true);
      expect(result.action).toBe('create_task');
      expect(mockCrmTaskRepository.save).toHaveBeenCalled();
      expect(mockActivityService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          trackableId: 42,
          trackableType: 'Lead',
          action: 'Create',
        }),
      );
    });

    it('executes send_whatsapp: dispatches WhatsApp message and logs agent turn', async () => {
      const result = await service.executeCrmAction(42, {
        action: 'send_whatsapp',
        params: {
          message: 'Hi Jane, saw you reviewing Acme requirements on Rhinover!',
        },
      });

      expect(result.success).toBe(true);
      expect(result.action).toBe('send_whatsapp');
      expect(mockWhatsAppService.sendMessage).toHaveBeenCalledWith(
        expect.objectContaining({
          toNumber: '+15551234567',
          leadId: 42,
        }),
      );
    });

    it('executes update_lead: updates temperature to HOT and updates repository', async () => {
      const result = await service.executeCrmAction(42, {
        action: 'update_lead',
        params: {
          leadTemperature: 'HOT',
        },
      });

      expect(result.success).toBe(true);
      expect(result.action).toBe('update_lead');
      expect(mockLeadRepository.update).toHaveBeenCalledWith(
        { id: 42, organizationId: 1 },
        { leadTemperature: 'HOT' },
      );
    });

    it('executes add_timeline_note: creates note entity and logs timeline entry', async () => {
      const result = await service.executeCrmAction(42, {
        action: 'add_timeline_note',
        params: {
          note: 'Prospect spent 45s on pricing page evaluating enterprise tier.',
        },
      });

      expect(result.success).toBe(true);
      expect(result.action).toBe('add_timeline_note');
      expect(mockNoteRepository.save).toHaveBeenCalled();
      expect(mockActivityService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          trackableId: 42,
          trackableType: 'Lead',
          action: 'Manual Entry',
        }),
      );
    });
  });
});
