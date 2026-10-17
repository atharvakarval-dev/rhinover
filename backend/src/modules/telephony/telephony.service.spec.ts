import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { Repository } from 'typeorm';
import { TelephonyService } from './telephony.service';
import { TwilioSettings } from './entities/twilio-settings.entity';
import { ExotelSettings } from './entities/exotel-settings.entity';
import { UserTelephony } from './entities/user-telephony.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { User } from '../users/entities/user.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { SlaService } from '../sla/sla.service';
import { NotificationService } from '../notifications/notification.service';

describe('TelephonyService', () => {
  let service: TelephonyService;
  let twilioSettingsRepo: Partial<Repository<TwilioSettings>>;
  let exotelSettingsRepo: Partial<Repository<ExotelSettings>>;
  let userTelephonyRepo: Partial<Repository<UserTelephony>>;
  let callLogRepo: Partial<Repository<CallLog>>;
  let leadRepo: Partial<Repository<Lead>>;
  let dealRepo: Partial<Repository<Deal>>;
  let contactRepo: Partial<Repository<Contact>>;
  let userRepo: Partial<Repository<User>>;
  let membershipRepo: Partial<Repository<OrganizationUser>>;
  let slaService: Partial<SlaService>;
  let notificationService: Partial<NotificationService>;
  let cls: Partial<ClsService>;

  const currentOrgId = 15;
  const currentUserId = 3;

  beforeEach(() => {
    cls = {
      get: jest.fn().mockReturnValue({
        id: currentUserId,
        organizationId: currentOrgId,
      }),
    };

    twilioSettingsRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    exotelSettingsRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    userTelephonyRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    callLogRepo = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn((val: any) => val) as any,
    };

    leadRepo = {
      createQueryBuilder: jest.fn(),
    };

    dealRepo = {
      createQueryBuilder: jest.fn(),
    };

    contactRepo = {
      createQueryBuilder: jest.fn(),
    };

    userRepo = {
      findOne: jest.fn(),
    };

    membershipRepo = {
      findOne: jest.fn(),
    };

    slaService = {
      markFirstResponse: jest.fn().mockResolvedValue(undefined),
    };

    notificationService = {
      create: jest.fn().mockResolvedValue(undefined),
    } as any;

    service = new TelephonyService(
      twilioSettingsRepo as Repository<TwilioSettings>,
      exotelSettingsRepo as Repository<ExotelSettings>,
      userTelephonyRepo as Repository<UserTelephony>,
      callLogRepo as Repository<CallLog>,
      leadRepo as Repository<Lead>,
      dealRepo as Repository<Deal>,
      contactRepo as Repository<Contact>,
      userRepo as Repository<User>,
      membershipRepo as Repository<OrganizationUser>,
      slaService as SlaService,
      notificationService as NotificationService,
      cls as ClsService,
    );
  });

  describe('getSettings', () => {
    it('returns unconfigured default if no settings exist', async () => {
      twilioSettingsRepo.findOne = jest.fn().mockResolvedValue(null);

      const result = await service.getSettings();
      expect(result.isConfigured).toBe(false);
      expect(result.accountSid).toBeNull();
    });

    it('masks authToken and apiSecret when settings exist', async () => {
      twilioSettingsRepo.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        accountSid: 'AC1234567890abcdef1234567890abcdef',
        authToken: 'secret_token_12345',
        apiKey: 'SK12345',
        apiSecret: 'super_secret_api_key_value',
        twimlAppSid: 'AP123',
        defaultCallerId: '+1234567890',
        recordCalls: true,
        enabled: true,
      });

      const result = await service.getSettings();
      expect(result.isConfigured).toBe(true);
      expect(result.authToken).toContain('••••••••');
      expect(result.apiSecret).toContain('••••••••');
    });
  });

  describe('generateVoiceToken', () => {
    it('returns null token gracefully if Twilio is not configured', async () => {
      twilioSettingsRepo.findOne = jest.fn().mockResolvedValue(null);

      const result = await service.generateVoiceToken();
      expect(result.token).toBeNull();
      expect(result.identity).toBe(`user_${currentUserId}`);
    });
  });

  describe('lookupByPhoneNumber', () => {
    it('returns nulls when rawPhone is empty', async () => {
      const result = await service.lookupByPhoneNumber(currentOrgId, '');
      expect(result).toEqual({ lead: null, contact: null });
    });

    it('searches lead and contact repositories scoped to organizationId', async () => {
      const mockLead = { id: 10, leadName: 'Test Lead', phone: '+1-555-123-4567' };
      const mockContact = { id: 20, firstName: 'Alice', contactNumber: '+1-555-123-4567' };

      const leadQb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockLead),
      };
      leadRepo.createQueryBuilder = jest.fn().mockReturnValue(leadQb);

      const contactQb = {
        where: jest.fn().mockReturnThis(),
        andWhere: jest.fn().mockReturnThis(),
        orderBy: jest.fn().mockReturnThis(),
        getOne: jest.fn().mockResolvedValue(mockContact),
      };
      contactRepo.createQueryBuilder = jest.fn().mockReturnValue(contactQb);

      const result = await service.lookupByPhoneNumber(currentOrgId, '+15551234567');
      expect(result.lead).toEqual(mockLead);
      expect(result.contact).toEqual(mockContact);
      expect(leadQb.where).toHaveBeenCalledWith('lead.organizationId = :organizationId', {
        organizationId: currentOrgId,
      });
      expect(contactQb.where).toHaveBeenCalledWith('contact.organizationId = :organizationId', {
        organizationId: currentOrgId,
      });
    });
  });

  describe('updateCallNotes', () => {
    it('updates notes on call log and saves', async () => {
      const mockLog = { id: 5, callSid: 'CA123', notes: 'Old' };
      callLogRepo.findOne = jest.fn().mockResolvedValue(mockLog);
      callLogRepo.save = jest.fn().mockImplementation((val) => Promise.resolve(val));

      const updated = await service.updateCallNotes('CA123', 'New call summary');
      expect(updated.notes).toBe('New call summary');
      expect(callLogRepo.save).toHaveBeenCalled();
    });

    it('throws NotFoundException if call log does not exist', async () => {
      callLogRepo.findOne = jest.fn().mockResolvedValue(null);

      await expect(service.updateCallNotes('CA999', 'Note')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
