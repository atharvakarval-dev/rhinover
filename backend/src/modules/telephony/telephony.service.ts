import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import * as twilio from 'twilio';

import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { CallStatus, CallType, TelephonyMedium } from '../call-logs/enums/call-log.enum';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { User } from '../users/entities/user.entity';
import { SlaService } from '../sla/sla.service';
import { NotificationService } from '../notifications/notification.service';
import { TwilioSettings } from './entities/twilio-settings.entity';
import { ExotelSettings } from './entities/exotel-settings.entity';
import { UserTelephony } from './entities/user-telephony.entity';
import { UpdateTwilioSettingsDto } from './dto/twilio-settings.dto';
import {
  UpdateExotelSettingsDto,
  InitiateExotelCallDto,
} from './dto/exotel-settings.dto';

@Injectable()
export class TelephonyService {
  private readonly logger = new Logger(TelephonyService.name);

  constructor(
    @InjectRepository(TwilioSettings)
    private readonly twilioSettingsRepository: Repository<TwilioSettings>,
    @InjectRepository(ExotelSettings)
    private readonly exotelSettingsRepository: Repository<ExotelSettings>,
    @InjectRepository(UserTelephony)
    private readonly userTelephonyRepository: Repository<UserTelephony>,
    @InjectRepository(CallLog)
    private readonly callLogRepository: Repository<CallLog>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(OrganizationUser)
    private readonly membershipRepository: Repository<OrganizationUser>,
    private readonly slaService: SlaService,
    private readonly notificationService: NotificationService,
    private readonly cls: ClsService,
  ) {}

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user) throw new BadRequestException('User context missing');
    return user;
  }

  private async requireAdmin(user: CurrentUserContext) {
    const membership = await this.membershipRepository.findOne({
      where: { userId: user.id, organizationId: user.organizationId },
      select: ['role'],
    });
    if (membership?.role !== OrganizationRole.ADMIN) {
      throw new ForbiddenException('Only organization admins can manage telephony settings.');
    }
  }

  // ==================== SETTINGS ====================

  async getSettings(): Promise<Partial<TwilioSettings> & { isConfigured: boolean }> {
    const user = this.currentUser();
    let settings = await this.twilioSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      return {
        organizationId: user.organizationId,
        accountSid: null,
        authToken: null,
        apiKey: null,
        apiSecret: null,
        twimlAppSid: null,
        defaultCallerId: null,
        recordCalls: true,
        enabled: false,
        isConfigured: false,
      };
    }

    const mask = (val: string | null) =>
      val ? `${val.slice(0, 4)}••••••••${val.slice(-4)}` : null;

    return {
      id: settings.id,
      organizationId: settings.organizationId,
      accountSid: settings.accountSid,
      authToken: mask(settings.authToken),
      apiKey: settings.apiKey,
      apiSecret: mask(settings.apiSecret),
      twimlAppSid: settings.twimlAppSid,
      defaultCallerId: settings.defaultCallerId,
      recordCalls: settings.recordCalls,
      enabled: settings.enabled,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
      isConfigured: Boolean(
        settings.accountSid &&
          settings.authToken &&
          settings.apiKey &&
          settings.apiSecret &&
          settings.twimlAppSid &&
          settings.defaultCallerId,
      ),
    };
  }

  async updateSettings(dto: UpdateTwilioSettingsDto): Promise<TwilioSettings> {
    const user = this.currentUser();
    await this.requireAdmin(user);

    let settings = await this.twilioSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      settings = this.twilioSettingsRepository.create({
        organizationId: user.organizationId,
        recordCalls: dto.recordCalls ?? true,
        enabled: dto.enabled ?? false,
      });
    }

    if (dto.accountSid !== undefined) settings.accountSid = dto.accountSid.trim() || null;
    if (dto.authToken !== undefined && !dto.authToken.includes('••••')) {
      settings.authToken = dto.authToken.trim() || null;
    }
    if (dto.apiKey !== undefined) settings.apiKey = dto.apiKey.trim() || null;
    if (dto.apiSecret !== undefined && !dto.apiSecret.includes('••••')) {
      settings.apiSecret = dto.apiSecret.trim() || null;
    }
    if (dto.twimlAppSid !== undefined) settings.twimlAppSid = dto.twimlAppSid.trim() || null;
    if (dto.defaultCallerId !== undefined) {
      settings.defaultCallerId = dto.defaultCallerId.trim() || null;
    }
    if (dto.recordCalls !== undefined) settings.recordCalls = dto.recordCalls;
    if (dto.enabled !== undefined) settings.enabled = dto.enabled;

    return this.twilioSettingsRepository.save(settings);
  }

  // ==================== WEBRTC ACCESS TOKEN ====================

  async generateVoiceToken(): Promise<{
    token: string;
    identity: string;
    callerId: string | null;
    recordCalls: boolean;
  }> {
    const user = this.currentUser();
    const settings = await this.twilioSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (
      !settings ||
      !settings.enabled ||
      !settings.accountSid ||
      !settings.apiKey ||
      !settings.apiSecret ||
      !settings.twimlAppSid
    ) {
      return {
        token: null as any,
        identity: `user_${user.id}`,
        callerId: settings?.defaultCallerId || null,
        recordCalls: settings?.recordCalls ?? true,
      };
    }

    const identity = `user_${user.id}`;

    // Register or update user identity record
    let userTel = await this.userTelephonyRepository.findOne({
      where: { userId: user.id },
    });
    if (!userTel) {
      userTel = this.userTelephonyRepository.create({
        userId: user.id,
        organizationId: user.organizationId,
        clientIdentity: identity,
        assignedNumber: settings.defaultCallerId,
      });
      await this.userTelephonyRepository.save(userTel);
    }

    // Build AccessToken with VoiceGrant
    const AccessToken = twilio.jwt.AccessToken;
    const VoiceGrant = AccessToken.VoiceGrant;

    const token = new AccessToken(
      settings.accountSid,
      settings.apiKey,
      settings.apiSecret,
      {
        identity,
        ttl: 3600, // 1 hour
      },
    );

    const grant = new VoiceGrant({
      outgoingApplicationSid: settings.twimlAppSid,
      incomingAllow: true,
    });
    token.addGrant(grant);

    return {
      token: token.toJwt(),
      identity,
      callerId: userTel.assignedNumber || settings.defaultCallerId,
      recordCalls: settings.recordCalls,
    };
  }

  // ==================== TWIML OUTBOUND WEBHOOK ====================

  async handleOutboundTwiML(body: Record<string, any>, host: string): Promise<string> {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    const callerIdentity = (body.Caller || '').replace('client:', '').trim();
    const toNumber = (body.To || '').trim();
    const callSid = body.CallSid;

    this.logger.log(`Outbound TwiML requested by ${callerIdentity} to ${toNumber} (SID: ${callSid})`);

    // Parse user id from caller identity (e.g. user_123)
    const match = callerIdentity.match(/^user_(\d+)$/);
    const userId = match ? Number(match[1]) : null;

    let user: User | null = null;
    let settings: TwilioSettings | null = null;
    let organizationId: number | null = null;

    if (userId) {
      user = await this.userRepository.findOne({
        where: { id: userId },
      });
      if (user) {
        const membership = await this.membershipRepository.findOne({
          where: { userId },
        });
        organizationId = membership?.organizationId || null;
        if (organizationId) {
          settings = await this.twilioSettingsRepository.findOne({
            where: { organizationId },
          });
        }
      }
    }

    if (!settings || !settings.defaultCallerId) {
      response.say('Your organization telephony is not configured with an outbound caller number.');
      return response.toString();
    }

    const callerId = settings.defaultCallerId;
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    // Lookup CRM lead or contact
    const { lead, contact } = organizationId
      ? await this.lookupByPhoneNumber(organizationId, toNumber)
      : { lead: null, contact: null };

    const receiverName = lead
      ? lead.leadName
      : contact
      ? `${contact.firstName} ${contact.lastName || ''}`.trim()
      : toNumber;

    // Create call log in Rhinover
    try {
      const callLog = this.callLogRepository.create({
        organizationId: organizationId || 1,
        ownerId: userId,
        callSid,
        type: CallType.OUTGOING,
        status: CallStatus.IN_PROGRESS,
        telephonyMedium: TelephonyMedium.TWILIO,
        fromNumber: callerId,
        toNumber,
        callerName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Sales Rep',
        receiverName,
        leadId: lead?.id || null,
        contactId: contact?.id || null,
        companyId: null,
        direction: 'outbound',
        startTime: new Date(),
      });
      await this.callLogRepository.save(callLog);
    } catch (err) {
      this.logger.error(`Failed to create outbound call log: ${err.message}`);
    }

    // Build TwiML instruction to dial the target PSTN number
    const dial = response.dial({
      callerId,
      record: settings.recordCalls ? 'record-from-answer-dual' : 'do-not-record',
      recordingStatusCallback: `${baseUrl}/telephony/webhooks/recording`,
    });

    dial.number(
      {
        statusCallback: `${baseUrl}/telephony/webhooks/status`,
        statusCallbackEvent: ['initiated', 'ringing', 'answered', 'completed'],
        statusCallbackMethod: 'POST',
      },
      toNumber,
    );

    return response.toString();
  }

  // ==================== TWIML INCOMING WEBHOOK ====================

  async handleIncomingTwiML(body: Record<string, any>, host: string): Promise<string> {
    const VoiceResponse = twilio.twiml.VoiceResponse;
    const response = new VoiceResponse();

    const fromNumber = (body.From || '').trim();
    const toNumber = (body.To || '').trim();
    const callSid = body.CallSid;

    this.logger.log(`Incoming call from ${fromNumber} to ${toNumber} (SID: ${callSid})`);

    // Match organization by the Twilio phone number receiving the call
    const settings = await this.twilioSettingsRepository.findOne({
      where: { defaultCallerId: toNumber, enabled: true },
    });

    if (!settings) {
      response.say('Thank you for calling. No representative is available to take this call right now.');
      return response.toString();
    }

    const organizationId = settings.organizationId;
    const protocol = host.includes('localhost') ? 'http' : 'https';
    const baseUrl = `${protocol}://${host}`;

    // Lookup CRM lead or contact
    const { lead, contact } = await this.lookupByPhoneNumber(organizationId, fromNumber);
    const callerName = lead
      ? lead.leadName
      : contact
      ? `${contact.firstName} ${contact.lastName || ''}`.trim()
      : fromNumber;

    // Determine target rep: owner of lead/contact if assigned, otherwise first org user
    const targetUserId = lead?.ownerId || contact?.ownerId || null;

    try {
      const callLog = this.callLogRepository.create({
        organizationId,
        ownerId: targetUserId,
        callSid,
        type: CallType.INCOMING,
        status: CallStatus.RINGING,
        telephonyMedium: TelephonyMedium.TWILIO,
        fromNumber,
        toNumber,
        callerName,
        receiverName: 'Sales Team',
        leadId: lead?.id || null,
        contactId: contact?.id || null,
        direction: 'inbound',
        startTime: new Date(),
      });
      await this.callLogRepository.save(callLog);

      // In-app notification to lead owner or escalation
      if (targetUserId) {
        await this.notificationService.create({
          organizationId,
          userId: targetUserId,
          type: 'incoming_call',
          title: `Incoming call from ${callerName}`,
          message: `Phone: ${fromNumber} ${lead ? `(Lead: ${lead.leadName})` : ''}`,
          meta: { callSid, fromNumber, leadId: lead?.id, contactId: contact?.id },
        });
      }
    } catch (err) {
      this.logger.error(`Failed to create incoming call log: ${err.message}`);
    }

    // Dial browser client
    const dial = response.dial({
      record: settings.recordCalls ? 'record-from-answer-dual' : 'do-not-record',
      recordingStatusCallback: `${baseUrl}/telephony/webhooks/recording`,
      timeout: 30,
    });

    if (targetUserId) {
      dial.client(`user_${targetUserId}`);
    } else {
      // Broadcast to any active reps registered in UserTelephony
      const reps = await this.userTelephonyRepository.find({
        where: { organizationId },
        take: 3,
      });
      for (const rep of reps) {
        dial.client(rep.clientIdentity);
      }
    }

    return response.toString();
  }

  // ==================== WEBHOOKS: STATUS & RECORDING ====================

  async handleStatusCallback(body: Record<string, any>) {
    const callSid = body.CallSid || body.ParentCallSid;
    const callStatus = body.CallStatus; // 'completed', 'busy', 'no-answer', 'failed', 'canceled'
    const duration = body.CallDuration ? Number(body.CallDuration) : 0;

    this.logger.log(`Twilio status callback for SID ${callSid}: status=${callStatus}, duration=${duration}s`);

    const callLog = await this.callLogRepository.findOne({
      where: { callSid },
    });

    if (!callLog) {
      this.logger.warn(`Call log for SID ${callSid} not found`);
      return;
    }

    let mappedStatus = CallStatus.COMPLETED;
    if (callStatus === 'busy') mappedStatus = CallStatus.BUSY;
    else if (callStatus === 'no-answer') mappedStatus = CallStatus.NO_ANSWER;
    else if (callStatus === 'failed') mappedStatus = CallStatus.FAILED;
    else if (callStatus === 'canceled') mappedStatus = CallStatus.CANCELLED;
    else if (callStatus === 'in-progress') mappedStatus = CallStatus.IN_PROGRESS;
    else if (callStatus === 'ringing') mappedStatus = CallStatus.RINGING;

    callLog.status = mappedStatus;
    if (duration > 0) callLog.duration = duration;
    callLog.endTime = new Date();

    await this.callLogRepository.save(callLog);

    // Record First Response on SLA ONLY when call actually connects
    if (
      mappedStatus === CallStatus.IN_PROGRESS ||
      mappedStatus === CallStatus.COMPLETED
    ) {
      if (callLog.leadId) {
        await this.slaService.markFirstResponse(
          callLog.leadId,
          callLog.organizationId,
          callLog.startTime || new Date(),
        );
      }
      if (callLog.dealId) {
        await this.slaService.markFirstResponseForDeal(
          callLog.dealId,
          callLog.organizationId,
          callLog.startTime || new Date(),
        );
      }
    }
  }

  async handleRecordingCallback(body: Record<string, any>) {
    const callSid = body.CallSid;
    const recordingUrl = body.RecordingUrl;
    const recordingDuration = body.RecordingDuration ? Number(body.RecordingDuration) : null;

    this.logger.log(`Twilio recording callback for SID ${callSid}: ${recordingUrl} (${recordingDuration}s)`);

    const callLog = await this.callLogRepository.findOne({
      where: { callSid },
    });

    if (!callLog) {
      this.logger.warn(`Call log for SID ${callSid} not found for recording`);
      return;
    }

    // Twilio provides URL; add .mp3 extension for direct audio element streaming
    callLog.recordingUrl = recordingUrl ? `${recordingUrl}.mp3` : null;
    callLog.recordingDuration = recordingDuration;
    if (recordingDuration && (!callLog.duration || callLog.duration === 0)) {
      callLog.duration = recordingDuration;
    }

    await this.callLogRepository.save(callLog);
  }

  // ==================== CALL NOTES & ATTACHMENTS ====================

  async updateCallNotes(callSid: string, notes: string): Promise<CallLog> {
    const user = this.currentUser();
    const callLog = await this.callLogRepository.findOne({
      where: { callSid, organizationId: user.organizationId },
    });
    if (!callLog) throw new NotFoundException(`Call log with SID ${callSid} not found`);

    callLog.notes = notes;
    return this.callLogRepository.save(callLog);
  }

  // ==================== LOOKUP UTILITY ====================

  async lookup(rawPhone: string) {
    const user = this.currentUser();
    return this.lookupByPhoneNumber(user.organizationId, rawPhone);
  }

  async lookupByPhoneNumber(organizationId: number, rawPhone: string) {
    if (!rawPhone) return { lead: null, contact: null };

    const clean = rawPhone.replace(/\D/g, ''); // strip non-digits
    const lastDigits = clean.length >= 7 ? clean.slice(-7) : clean;

    const lead = await this.leadRepository
      .createQueryBuilder('lead')
      .where('lead.organizationId = :organizationId', { organizationId })
      .andWhere('lead.deletedAt IS NULL')
      .andWhere("REGEXP_REPLACE(lead.phone, '[^0-9]', '', 'g') LIKE :phone", {
        phone: `%${lastDigits}%`,
      })
      .orderBy('lead.id', 'DESC')
      .getOne();

    const contact = await this.contactRepository
      .createQueryBuilder('contact')
      .where('contact.organizationId = :organizationId', { organizationId })
      .andWhere('contact.deletedAt IS NULL')
      .andWhere("REGEXP_REPLACE(contact.contactNumber, '[^0-9]', '', 'g') LIKE :phone", {
        phone: `%${lastDigits}%`,
      })
      .orderBy('contact.id', 'DESC')
      .getOne();

    return { lead, contact };
  }

  // ==================== EXOTEL TELEPHONY ====================

  async getExotelSettings(): Promise<
    Partial<ExotelSettings> & { isConfigured: boolean }
  > {
    const user = this.currentUser();
    const settings = await this.exotelSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      return {
        organizationId: user.organizationId,
        accountSid: null,
        apiKey: null,
        apiToken: null,
        subdomain: 'api.exotel.com',
        callerId: null,
        recordCalls: true,
        enabled: false,
        isConfigured: false,
      };
    }

    const mask = (val: string | null) =>
      val ? `${val.slice(0, 4)}••••••••${val.slice(-4)}` : null;

    return {
      id: settings.id,
      organizationId: settings.organizationId,
      accountSid: settings.accountSid,
      apiKey: settings.apiKey,
      apiToken: mask(settings.apiToken),
      subdomain: settings.subdomain,
      callerId: settings.callerId,
      recordCalls: settings.recordCalls,
      enabled: settings.enabled,
      createdAt: settings.createdAt,
      updatedAt: settings.updatedAt,
      isConfigured: Boolean(
        settings.accountSid &&
          settings.apiKey &&
          settings.apiToken &&
          settings.callerId &&
          settings.enabled,
      ),
    };
  }

  async updateExotelSettings(
    dto: UpdateExotelSettingsDto,
  ): Promise<ExotelSettings> {
    const user = this.currentUser();
    await this.requireAdmin(user);

    let settings = await this.exotelSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      settings = this.exotelSettingsRepository.create({
        organizationId: user.organizationId,
        recordCalls: dto.recordCalls ?? true,
        enabled: dto.enabled ?? false,
      });
    }

    if (dto.accountSid !== undefined)
      settings.accountSid = dto.accountSid.trim() || null;
    if (dto.apiKey !== undefined) settings.apiKey = dto.apiKey.trim() || null;
    if (dto.apiToken !== undefined && !dto.apiToken.includes('••••')) {
      settings.apiToken = dto.apiToken.trim() || null;
    }
    if (dto.subdomain !== undefined)
      settings.subdomain = dto.subdomain.trim() || 'api.exotel.com';
    if (dto.callerId !== undefined)
      settings.callerId = dto.callerId.trim() || null;
    if (dto.recordCalls !== undefined) settings.recordCalls = dto.recordCalls;
    if (dto.enabled !== undefined) settings.enabled = dto.enabled;

    return this.exotelSettingsRepository.save(settings);
  }

  async initiateExotelCall(
    dto: InitiateExotelCallDto,
  ): Promise<{ message: string; callSid: string }> {
    const user = this.currentUser();
    const settings = await this.exotelSettingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (
      !settings ||
      !settings.enabled ||
      !settings.accountSid ||
      !settings.apiKey ||
      !settings.apiToken ||
      !settings.callerId
    ) {
      throw new BadRequestException(
        'Exotel telephony is not configured or enabled for your organization.',
      );
    }

    // Determine sales rep phone number
    const userRecord = await this.userRepository.findOne({
      where: { id: user.id },
    });
    const userTel = await this.userTelephonyRepository.findOne({
      where: { userId: user.id },
    });
    const repPhone =
      userTel?.assignedNumber ||
      (userRecord?.mobileNumber
        ? `${userRecord.countryCode || '+91'}${userRecord.mobileNumber}`
        : null);

    if (!repPhone) {
      throw new BadRequestException(
        'You do not have a verified mobile number in your profile. Please add your mobile number to receive Exotel bridge calls.',
      );
    }

    // Validate that linked deal and lead belong to caller's organization
    if (dto.dealId) {
      const deal = await this.dealRepository.findOne({
        where: { id: dto.dealId, organizationId: user.organizationId },
      });
      if (!deal) {
        throw new BadRequestException(
          `Deal #${dto.dealId} not found in your organization.`,
        );
      }
    }
    if (dto.leadId) {
      const lead = await this.leadRepository.findOne({
        where: { id: dto.leadId, organizationId: user.organizationId },
      });
      if (!lead) {
        throw new BadRequestException(
          `Lead #${dto.leadId} not found in your organization.`,
        );
      }
    }

    const cleanTo = dto.toNumber.replace(/\D/g, '');
    const cleanFrom = repPhone.replace(/\D/g, '');

    const endpoint = `https://${settings.subdomain}/v1/Accounts/${settings.accountSid}/Calls/connect.json`;
    const authHeader =
      'Basic ' +
      Buffer.from(`${settings.apiKey}:${settings.apiToken}`).toString('base64');

    const params = new URLSearchParams();
    params.append('From', cleanFrom);
    params.append('To', cleanTo);
    params.append('CallerId', settings.callerId);
    params.append('CallType', 'trans');
    params.append('Record', settings.recordCalls ? 'true' : 'false');

    let exotelCallSid = `exo_${Date.now()}`;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: params.toString(),
      });

      if (!response.ok) {
        const errText = await response.text();
        this.logger.error(
          `Exotel call connect failed (${response.status}): ${errText}`,
        );
        throw new BadRequestException(`Exotel API error: ${errText}`);
      }

      const data = await response.json();
      if (data.Call?.Sid) {
        exotelCallSid = data.Call.Sid;
      }
    } catch (err: any) {
      if (err instanceof BadRequestException) throw err;
      throw new BadRequestException(
        `Failed to connect Exotel call: ${err?.message || err}`,
      );
    }

    // Create call log
    const callLog = this.callLogRepository.create({
      organizationId: user.organizationId,
      ownerId: user.id,
      callSid: exotelCallSid,
      type: CallType.OUTGOING,
      status: CallStatus.INITIATED,
      telephonyMedium: TelephonyMedium.EXOTEL,
      fromNumber: cleanFrom,
      toNumber: cleanTo,
      callerName: userRecord
        ? `${userRecord.firstName} ${userRecord.lastName || ''}`.trim()
        : 'Sales Rep',
      receiverName: dto.toNumber,
      leadId: dto.leadId || null,
      dealId: dto.dealId || null,
      contactId: dto.contactId || null,
      direction: 'outbound',
      startTime: new Date(),
    });
    await this.callLogRepository.save(callLog);

    return {
      message:
        'Exotel is dialing your phone. Please answer to connect to the lead.',
      callSid: exotelCallSid,
    };
  }

  async handleExotelWebhook(payload: Record<string, any>): Promise<void> {
    const callSid = payload.CallSid || payload.Sid;
    if (!callSid) return;

    const callLog = await this.callLogRepository.findOne({
      where: { callSid },
    });
    if (!callLog) {
      this.logger.warn(
        `Exotel webhook received for unknown callSid: ${callSid}`,
      );
      return;
    }

    const statusStr = (payload.Status || '').toLowerCase();
    let mappedStatus = CallStatus.COMPLETED;
    if (statusStr.includes('busy')) mappedStatus = CallStatus.BUSY;
    else if (statusStr.includes('no-answer') || statusStr.includes('failed'))
      mappedStatus = CallStatus.NO_ANSWER;
    else if (statusStr.includes('completed'))
      mappedStatus = CallStatus.COMPLETED;
    else if (statusStr.includes('in-progress'))
      mappedStatus = CallStatus.IN_PROGRESS;

    const duration =
      payload.RecordingDuration ||
      payload.Duration ||
      payload.DialCallDuration;

    callLog.status = mappedStatus;
    if (duration) callLog.recordingDuration = parseInt(duration, 10);
    if (payload.RecordingUrl) callLog.recordingUrl = payload.RecordingUrl;
    callLog.endTime = new Date();

    await this.callLogRepository.save(callLog);

    // Record First Response on SLA ONLY when call actually connects (in-progress or completed)
    if (
      mappedStatus === CallStatus.IN_PROGRESS ||
      mappedStatus === CallStatus.COMPLETED
    ) {
      if (callLog.leadId) {
        await this.slaService.markFirstResponse(
          callLog.leadId,
          callLog.organizationId,
          callLog.startTime || new Date(),
        );
      }
      if (callLog.dealId) {
        await this.slaService.markFirstResponseForDeal(
          callLog.dealId,
          callLog.organizationId,
          callLog.startTime || new Date(),
        );
      }
    }
  }
}
