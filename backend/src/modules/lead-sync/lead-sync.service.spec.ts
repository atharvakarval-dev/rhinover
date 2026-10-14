import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';

import { LeadSyncService } from './lead-sync.service';
import { FacebookPage } from './entities/facebook-page.entity';
import { FacebookLeadForm } from './entities/facebook-lead-form.entity';
import { LeadSyncLog, LeadSyncStatus } from './entities/lead-sync-log.entity';
import { Lead } from '../leads/entities/lead.entity';
import { ActivityService } from '../activites/activity.service';
import { ActionType } from '../activites/enums/action-type.enum';
import { NotificationService } from '../notifications/notification.service';
import { SlaService } from '../sla/sla.service';

describe('LeadSyncService', () => {
  let service: LeadSyncService;

  const mockUser = {
    id: 10,
    email: 'admin@rhinover.com',
    organizationId: 1,
    role: 'ADMIN',
  };

  const mockPageRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn((dto) => dto),
    save: jest.fn(async (entity) => ({ id: 1, ...entity })),
    delete: jest.fn(async () => ({ affected: 1 })),
  };

  const mockFormRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn((dto) => dto),
    save: jest.fn(async (entity) => ({ id: 1, ...entity })),
    delete: jest.fn(async () => ({ affected: 1 })),
  };

  const mockLogRepo = {
    create: jest.fn((dto) => dto),
    save: jest.fn(async (entity) => ({ id: 1, ...entity })),
    findOne: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockLeadRepo = {
    findOne: jest.fn(),
    create: jest.fn((dto) => dto),
    save: jest.fn(async (entity) => ({ id: 101, ...entity })),
  };

  const mockActivityService = {
    create: jest.fn(async () => ({})),
  };

  const mockNotificationService = {
    create: jest.fn(async () => ({})),
  };

  const mockSlaService = {
    applyPolicyToLead: jest.fn(async () => ({})),
  };

  const mockClsService = {
    get: jest.fn((key: string) => mockUser),
  };

  const mockDataSource = {
    transaction: jest.fn(async (cb: any) => {
      const manager = {
        create: jest.fn((entityClass: any, dto: any) => ({ ...dto })),
        save: jest.fn(async (entity: any) => ({ id: 101, ...entity })),
      };
      return await cb(manager);
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LeadSyncService,
        {
          provide: getRepositoryToken(FacebookPage),
          useValue: mockPageRepo,
        },
        {
          provide: getRepositoryToken(FacebookLeadForm),
          useValue: mockFormRepo,
        },
        {
          provide: getRepositoryToken(LeadSyncLog),
          useValue: mockLogRepo,
        },
        {
          provide: getRepositoryToken(Lead),
          useValue: mockLeadRepo,
        },
        {
          provide: ActivityService,
          useValue: mockActivityService,
        },
        {
          provide: NotificationService,
          useValue: mockNotificationService,
        },
        {
          provide: SlaService,
          useValue: mockSlaService,
        },
        {
          provide: ClsService,
          useValue: mockClsService,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<LeadSyncService>(LeadSyncService);
  });

  describe('Page Management', () => {
    it('connectPage should save page credentials for organization', async () => {
      mockPageRepo.findOne.mockResolvedValue(null);

      const result = await service.connectPage({
        pageId: 'page_123',
        pageName: 'Rhinover Official',
        accessToken: 'EAAG_SECRET_TOKEN_12345',
        category: 'Software',
      });

      expect(mockPageRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 1,
          pageId: 'page_123',
          pageName: 'Rhinover Official',
        }),
      );
      expect(mockPageRepo.save).toHaveBeenCalled();
      expect(result.pageId).toBe('page_123');
    });

    it('getPages should mask access tokens', async () => {
      mockPageRepo.find.mockResolvedValue([
        {
          id: 1,
          pageId: 'page_123',
          pageName: 'Rhinover Official',
          accessToken: 'EAAG_SECRET_TOKEN_12345',
          organizationId: 1,
        },
      ]);

      const pages = await service.getPages();
      expect(pages).toHaveLength(1);
      expect(pages[0].accessToken).toBe('EAAG...2345');
    });
  });

  describe('Form Management', () => {
    it('saveForm should reject if page not connected to tenant', async () => {
      mockPageRepo.findOne.mockResolvedValue(null);

      await expect(
        service.saveForm({
          pageId: 'page_999',
          formId: 'form_123',
          formName: 'Summer Promo Form',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('saveForm should create form with field mappings', async () => {
      mockPageRepo.findOne.mockResolvedValue({ id: 1, pageId: 'page_123' });
      mockFormRepo.findOne.mockResolvedValue(null);

      const result = await service.saveForm({
        pageId: 'page_123',
        formId: 'form_123',
        formName: 'Summer Promo Form',
        fieldMapping: {
          full_name: 'leadName',
          email: 'email',
          phone_number: 'phone',
        },
        autoAssignUserId: 10,
      });

      expect(mockFormRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 1,
          pageId: 'page_123',
          formId: 'form_123',
          autoAssignUserId: 10,
        }),
      );
      expect(mockFormRepo.save).toHaveBeenCalled();
    });
  });

  describe('Webhook Verification & Processing', () => {
    it('verifyWebhookChallenge should verify token and return challenge', () => {
      process.env.FB_LEADGEN_VERIFY_TOKEN = 'rhinover_secret_verify';

      const challenge = service.verifyWebhookChallenge({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'rhinover_secret_verify',
        'hub.challenge': '123456789',
      });

      expect(challenge).toBe('123456789');
    });

    it('verifyWebhookChallenge should throw ForbiddenException if token invalid', () => {
      expect(() => {
        service.verifyWebhookChallenge({
          'hub.mode': 'subscribe',
          'hub.verify_token': 'wrong_token',
          'hub.challenge': '123456789',
        });
      }).toThrow(ForbiddenException);
    });

    it('processSingleMetaLead should ingest lead, apply SLA, and log success', async () => {
      const form = {
        organizationId: 1,
        formId: 'form_123',
        formName: 'Lead Gen Form',
        fieldMapping: {
          full_name: 'leadName',
          email: 'email',
          phone_number: 'phone',
          company_name: 'companyName',
        },
        autoAssignUserId: 10,
        defaultLeadStatus: 'NEW',
      } as any;

      const rawLead = {
        id: 'leadgen_999',
        field_data: [
          { name: 'full_name', values: ['Bruce Wayne'] },
          { name: 'email', values: ['bruce@wayneenterprises.com'] },
          { name: 'phone_number', values: ['+15551234567'] },
          { name: 'company_name', values: ['Wayne Enterprises'] },
        ],
      };

      // No duplicate by leadgen_id or email
      mockLeadRepo.findOne.mockResolvedValue(null);

      const result = await service.processSingleMetaLead(1, form, rawLead);

      expect(result.status).toBe(LeadSyncStatus.SUCCESS);
      expect(result.leadId).toBe(101);
      expect(mockActivityService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          organizationId: 1,
          action: ActionType.CREATE,
          parameters: expect.objectContaining({
            leadName: 'Bruce Wayne',
            source: 'Facebook Lead Ad',
          }),
        }),
        expect.anything(),
      );
      expect(mockSlaService.applyPolicyToLead).toHaveBeenCalled();
      expect(mockNotificationService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          userId: 10,
          title: expect.stringContaining('Bruce Wayne'),
        }),
      );
      expect(mockLogRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: LeadSyncStatus.SUCCESS,
          createdLeadId: 101,
        }),
      );
    });

    it('processSingleMetaLead should skip and log DUPLICATE if facebookLeadId exists', async () => {
      const form = {
        organizationId: 1,
        formId: 'form_123',
        formName: 'Lead Gen Form',
      } as any;

      mockLeadRepo.findOne.mockResolvedValueOnce({
        id: 50,
        organizationId: 1,
        facebookLeadId: 'leadgen_already_synced',
      });

      const result = await service.processSingleMetaLead(1, form, {
        id: 'leadgen_already_synced',
        field_data: [],
      });

      expect(result.status).toBe(LeadSyncStatus.DUPLICATE);
      expect(result.leadId).toBe(50);
      expect(mockLogRepo.save).toHaveBeenCalledWith(
        expect.objectContaining({
          status: LeadSyncStatus.DUPLICATE,
        }),
      );
    });

    it('processSingleMetaLead should detect duplicate email/phone and update activity', async () => {
      const form = {
        organizationId: 1,
        formId: 'form_123',
        formName: 'Lead Gen Form',
        fieldMapping: {
          email: 'email',
        },
      } as any;

      // Primary check: no facebook_lead_id match
      mockLeadRepo.findOne.mockResolvedValueOnce(null);
      // Secondary check: email duplicate match
      mockLeadRepo.findOne.mockResolvedValueOnce({
        id: 77,
        organizationId: 1,
        email: 'clark@dailyplanet.com',
        ownerId: 5,
      });

      const result = await service.processSingleMetaLead(1, form, {
        id: 'leadgen_new_id',
        field_data: [{ name: 'email', values: ['clark@dailyplanet.com'] }],
      });

      expect(result.status).toBe(LeadSyncStatus.DUPLICATE);
      expect(result.leadId).toBe(77);
      expect(mockActivityService.create).toHaveBeenCalledWith(
        expect.objectContaining({
          trackableId: 77,
          action: ActionType.UPDATE,
        }),
      );
    });
  });

  describe('Manual Sync & Retry', () => {
    it('manualSyncFormLeads should fetch leads from Graph API and process each', async () => {
      mockFormRepo.findOne.mockResolvedValue({
        id: 1,
        organizationId: 1,
        formId: 'form_100',
        pageId: 'page_100',
        fieldMapping: { email: 'email' },
      });
      mockPageRepo.findOne.mockResolvedValue({
        id: 1,
        organizationId: 1,
        pageId: 'page_100',
        accessToken: 'EAAG_TOKEN',
      });

      jest.spyOn(service, 'httpGet').mockResolvedValueOnce({
        data: [
          {
            id: 'lead_1',
            field_data: [{ name: 'email', values: ['lead1@test.com'] }],
          },
          {
            id: 'lead_2',
            field_data: [{ name: 'email', values: ['lead2@test.com'] }],
          },
        ],
      });

      // Both leads new
      mockLeadRepo.findOne.mockResolvedValue(null);

      const res = await service.manualSyncFormLeads('form_100');

      expect(res.totalFetched).toBe(2);
      expect(res.imported).toBe(2);
      expect(mockFormRepo.save).toHaveBeenCalled();
    });

    it('retryFailedSync should reprocess lead and increment retryCount', async () => {
      const mockLog = {
        id: 99,
        organizationId: 1,
        formId: 'form_100',
        leadgenId: 'lead_failed_1',
        payload: {
          id: 'lead_failed_1',
          field_data: [{ name: 'email', values: ['retry@test.com'] }],
        },
        retryCount: 0,
        status: LeadSyncStatus.FAILED,
      };

      mockLogRepo.findOne.mockResolvedValue(mockLog);
      mockFormRepo.findOne.mockResolvedValue({
        id: 1,
        organizationId: 1,
        formId: 'form_100',
        pageId: 'page_100',
        fieldMapping: { email: 'email' },
      });
      mockPageRepo.findOne.mockResolvedValue({
        id: 1,
        pageId: 'page_100',
        accessToken: 'TOKEN',
      });

      mockLeadRepo.findOne.mockResolvedValue(null);

      const res = await service.retryFailedSync(99);

      expect(mockLog.retryCount).toBe(1);
      expect(res.success).toBe(true);
      expect(res.leadId).toBe(101);
    });
  });
});
