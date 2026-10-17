import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { Repository } from 'typeorm';
import { WhatsAppService } from './whatsapp.service';
import { WhatsAppSettings } from './entities/whatsapp-settings.entity';
import {
  WhatsAppMessage,
  WhatsAppMessageDirection,
  WhatsAppMessageStatus,
} from './entities/whatsapp-message.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { ActivityService } from '../activites/activity.service';
import { NotificationService } from '../notifications/notification.service';
import { SlaService } from '../sla/sla.service';

describe('WhatsAppService', () => {
  let service: WhatsAppService;
  let settingsRepo: Partial<Repository<WhatsAppSettings>>;
  let messageRepo: Partial<Repository<WhatsAppMessage>>;
  let leadRepo: Partial<Repository<Lead>>;
  let dealRepo: Partial<Repository<Deal>>;
  let contactRepo: Partial<Repository<Contact>>;
  let membershipRepo: Partial<Repository<OrganizationUser>>;
  let activityService: Partial<ActivityService>;
  let notificationService: Partial<NotificationService>;
  let slaService: Partial<SlaService>;
  let cls: Partial<ClsService>;

  const currentOrgId = 22;
  const currentUserId = 5;

  beforeEach(() => {
    cls = {
      get: jest.fn().mockReturnValue({
        id: currentUserId,
        organizationId: currentOrgId,
      }),
    };

    settingsRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn((val: any) => val) as any,
    };

    messageRepo = {
      findOne: jest.fn(),
      save: jest.fn().mockImplementation((val) => Promise.resolve({ id: 101, ...val })),
      create: jest.fn((val: any) => val) as any,
      update: jest.fn().mockResolvedValue({} as any),
      createQueryBuilder: jest.fn(),
    };

    leadRepo = {
      createQueryBuilder: jest.fn(),
    };

    dealRepo = {
      findOne: jest.fn(),
    };

    contactRepo = {
      createQueryBuilder: jest.fn(),
    };

    membershipRepo = {
      findOne: jest.fn(),
    };

    const templateRepo = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn(),
      create: jest.fn((v: any) => v) as any,
      save: jest.fn().mockImplementation((v) => Promise.resolve({ id: 1, ...v })),
      remove: jest.fn().mockResolvedValue({} as any),
    };

    activityService = {
      create: jest.fn().mockResolvedValue({} as any),
    };

    notificationService = {
      create: jest.fn().mockResolvedValue(undefined),
    } as any;

    slaService = {
      markFirstResponse: jest.fn().mockResolvedValue(undefined),
    };

    service = new WhatsAppService(
      settingsRepo as Repository<WhatsAppSettings>,
      messageRepo as Repository<WhatsAppMessage>,
      leadRepo as Repository<Lead>,
      dealRepo as Repository<Deal>,
      contactRepo as Repository<Contact>,
      membershipRepo as Repository<OrganizationUser>,
      templateRepo as any,
      activityService as ActivityService,
      notificationService as NotificationService,
      slaService as SlaService,
      cls as ClsService,
    );
  });

  describe('getSettings', () => {
    it('returns unconfigured default if settings do not exist', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue(null);

      const result = await service.getSettings();
      expect(result.isConfigured).toBe(false);
      expect(result.accessToken).toBeNull();
    });

    it('masks tokens when settings are configured', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        wabaId: 'waba_123',
        phoneNumberId: 'phone_id_456',
        accessToken: 'EAAB1234567890abcdef12345',
        webhookVerifyToken: 'verify_token_secret_123',
        businessPhoneNumber: '+1 555-0199',
        enabled: true,
      });

      const result = await service.getSettings();
      expect(result.isConfigured).toBe(true);
      expect(result.accessToken).toContain('••••••••');
      expect(result.webhookVerifyToken).toContain('••••••••');
    });
  });

  describe('sendMessage', () => {
    it('throws BadRequestException if WhatsApp is not enabled/configured', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.sendMessage({
          toNumber: '+15551234567',
          body: 'Hello there!',
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('creates message and logs to timeline when configured', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        phoneNumberId: 'phone_123',
        accessToken: 'valid_token',
        businessPhoneNumber: '+1 555-0199',
        enabled: true,
      });

      // Mock fetch
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: jest.fn().mockResolvedValue({
          messages: [{ id: 'wamid.HBgLMTEwMDAwMDAwMBUC' }],
        }),
      } as any);

      const msg = await service.sendMessage({
        toNumber: '+15551234567',
        body: 'Follow-up on proposal',
        leadId: 44,
      });

      expect(msg).toBeDefined();
      expect(msg.direction).toBe(WhatsAppMessageDirection.OUTBOUND);
      expect(msg.body).toBe('Follow-up on proposal');
      expect(messageRepo.save).toHaveBeenCalled();
      expect(activityService.create).toHaveBeenCalled();
      expect(slaService.markFirstResponse).toHaveBeenCalledWith(
        44,
        currentOrgId,
        expect.any(Date),
      );
    });
  });

  describe('verifyWebhookChallenge', () => {
    it('returns challenge on token match', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        webhookVerifyToken: 'my_secret_token',
      });

      const challenge = await service.verifyWebhookChallenge({
        'hub.mode': 'subscribe',
        'hub.verify_token': 'my_secret_token',
        'hub.challenge': '1158201444',
      });

      expect(challenge).toBe('1158201444');
    });

    it('throws ForbiddenException on invalid token', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.verifyWebhookChallenge({
          'hub.mode': 'subscribe',
          'hub.verify_token': 'wrong_token',
          'hub.challenge': '1158201444',
        }),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('handleWebhookPayload', () => {
    it('updates message status to delivered on delivery receipt', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        phoneNumberId: 'phone_123',
      });

      await service.handleWebhookPayload({
        entry: [
          {
            changes: [
              {
                value: {
                  metadata: { phone_number_id: 'phone_123' },
                  statuses: [
                    {
                      id: 'wamid.12345',
                      status: 'delivered',
                    },
                  ],
                },
              },
            ],
          },
        ],
      });

      expect(messageRepo.update).toHaveBeenCalledWith(
        { messageId: 'wamid.12345', organizationId: currentOrgId },
        { status: WhatsAppMessageStatus.DELIVERED },
      );
    });

    it('receives incoming message, matches lead and logs timeline activity', async () => {
      settingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        phoneNumberId: 'phone_123',
        businessPhoneNumber: '+1 555-0199',
      });

      const mockLead = { id: 77, leadName: 'Sarah Connor', phone: '+15559876543', ownerId: 3 };
      const qb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockLead),
      };
      leadRepo.createQueryBuilder = jest.fn().mockReturnValue(qb);
      contactRepo.createQueryBuilder = jest.fn().mockReturnValue({
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(null),
      });

      await service.handleWebhookPayload({
        entry: [
          {
            changes: [
              {
                value: {
                  metadata: { phone_number_id: 'phone_123' },
                  messages: [
                    {
                      from: '15559876543',
                      id: 'wamid.inbound_999',
                      timestamp: '1710000000',
                      text: { body: 'Yes, please send the contract.' },
                    },
                  ],
                },
              },
            ],
          },
        ],
      });

      expect(messageRepo.save).toHaveBeenCalled();
      expect(activityService.create).toHaveBeenCalled();
    });
  });
});
