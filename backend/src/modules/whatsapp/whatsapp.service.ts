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

import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { ActivityService } from '../activites/activity.service';
import { ActionType } from '../activites/enums/action-type.enum';
import { TrackableType } from '../activites/enums/trackable-type.enum';
import { NotificationService } from '../notifications/notification.service';
import { SlaService } from '../sla/sla.service';
import { WhatsAppSettings } from './entities/whatsapp-settings.entity';
import {
  WhatsAppMessage,
  WhatsAppMessageDirection,
  WhatsAppMessageStatus,
} from './entities/whatsapp-message.entity';
import { WhatsAppTemplate } from './entities/whatsapp-template.entity';
import { UpdateWhatsAppSettingsDto } from './dto/whatsapp-settings.dto';
import { SendWhatsAppMessageDto } from './dto/send-whatsapp-message.dto';
import { ListWhatsAppMessagesDto } from './dto/list-whatsapp-messages.dto';
import {
  CreateWhatsAppTemplateDto,
  UpdateWhatsAppTemplateDto,
  PreviewWhatsAppTemplateDto,
} from './dto/whatsapp-template.dto';

@Injectable()
export class WhatsAppService {
  private readonly logger = new Logger(WhatsAppService.name);

  constructor(
    @InjectRepository(WhatsAppSettings)
    private readonly settingsRepository: Repository<WhatsAppSettings>,
    @InjectRepository(WhatsAppMessage)
    private readonly messageRepository: Repository<WhatsAppMessage>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(OrganizationUser)
    private readonly membershipRepository: Repository<OrganizationUser>,
    @InjectRepository(WhatsAppTemplate)
    private readonly templateRepository: Repository<WhatsAppTemplate>,
    private readonly activityService: ActivityService,
    private readonly notificationService: NotificationService,
    private readonly slaService: SlaService,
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
      throw new ForbiddenException('Only organization admins can manage WhatsApp settings.');
    }
  }

  // ==================== SETTINGS ====================

  async getSettings(): Promise<Partial<WhatsAppSettings> & { isConfigured: boolean }> {
    const user = this.currentUser();
    const settings = await this.settingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      return {
        organizationId: user.organizationId,
        wabaId: null,
        phoneNumberId: null,
        accessToken: null,
        webhookVerifyToken: null,
        businessPhoneNumber: null,
        enabled: false,
        autoReplyEnabled: true,
        autoReplyTemplate:
          'Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding "{{requirement}}" and our team will connect with you shortly.',
        isConfigured: false,
      };
    }

    const mask = (val: string | null) =>
      val ? `${val.slice(0, 4)}••••••••${val.slice(-4)}` : null;

    return {
      id: settings.id,
      organizationId: settings.organizationId,
      wabaId: settings.wabaId,
      phoneNumberId: settings.phoneNumberId,
      accessToken: mask(settings.accessToken),
      webhookVerifyToken: mask(settings.webhookVerifyToken),
      businessPhoneNumber: settings.businessPhoneNumber,
      enabled: settings.enabled,
      autoReplyEnabled: settings.autoReplyEnabled ?? true,
      autoReplyTemplate:
        settings.autoReplyTemplate ??
        'Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding "{{requirement}}" and our team will connect with you shortly.',
      isConfigured: Boolean(
        settings.enabled &&
        settings.phoneNumberId &&
        settings.accessToken,
      ),
    };
  }

  async updateSettings(dto: UpdateWhatsAppSettingsDto) {
    const user = this.currentUser();
    await this.requireAdmin(user);

    let settings = await this.settingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings) {
      settings = this.settingsRepository.create({
        organizationId: user.organizationId,
      });
    }

    if (dto.wabaId !== undefined) settings.wabaId = dto.wabaId.trim() || null;
    if (dto.phoneNumberId !== undefined) {
      settings.phoneNumberId = dto.phoneNumberId.trim() || null;
    }
    if (dto.accessToken !== undefined && !dto.accessToken.includes('••••')) {
      settings.accessToken = dto.accessToken.trim() || null;
    }
    if (
      dto.webhookVerifyToken !== undefined &&
      !dto.webhookVerifyToken.includes('••••')
    ) {
      settings.webhookVerifyToken = dto.webhookVerifyToken.trim() || null;
    }
    if (dto.businessPhoneNumber !== undefined) {
      settings.businessPhoneNumber = dto.businessPhoneNumber.trim() || null;
    }
    if (dto.enabled !== undefined) settings.enabled = dto.enabled;
    if (dto.autoReplyEnabled !== undefined) settings.autoReplyEnabled = dto.autoReplyEnabled;
    if (dto.autoReplyTemplate !== undefined) {
      settings.autoReplyTemplate = dto.autoReplyTemplate.trim();
    }

    return this.settingsRepository.save(settings);
  }

  // ==================== MESSAGING ====================

  async sendMessage(dto: SendWhatsAppMessageDto): Promise<WhatsAppMessage> {
    const user = this.currentUser();
    const settings = await this.settingsRepository.findOne({
      where: { organizationId: user.organizationId },
    });

    if (!settings || !settings.enabled || !settings.phoneNumberId || !settings.accessToken) {
      throw new BadRequestException('WhatsApp is not configured or enabled for this organization.');
    }

    const cleanTo = dto.toNumber.replace(/\D/g, '');
    if (!cleanTo) {
      throw new BadRequestException('Invalid recipient phone number.');
    }

    // Call Meta Cloud API
    let metaMessageId = `sim_${Date.now()}`;
    try {
      const url = `https://graph.facebook.com/v19.0/${settings.phoneNumberId}/messages`;
      const payload: Record<string, any> = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: cleanTo,
        type: 'text',
        text: { body: dto.body },
      };

      if (dto.templateName) {
        payload.type = 'template';
        payload.template = {
          name: dto.templateName,
          language: { code: 'en' },
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${settings.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.messages?.[0]?.id) {
          metaMessageId = data.messages[0].id;
        }
      } else {
        const err = await response.text();
        this.logger.warn(`Meta API non-ok response: ${err}`);
      }
    } catch (e: any) {
      this.logger.error(`Failed to dispatch Meta WhatsApp message: ${e.message}`);
    }

    // Save outbound message
    const message = this.messageRepository.create({
      organizationId: user.organizationId,
      messageId: metaMessageId,
      direction: WhatsAppMessageDirection.OUTBOUND,
      fromNumber: settings.businessPhoneNumber || 'WhatsApp',
      toNumber: dto.toNumber,
      body: dto.body,
      mediaUrl: dto.mediaUrl || null,
      mediaType: dto.mediaType || null,
      status: WhatsAppMessageStatus.SENT,
      templateName: dto.templateName || null,
      leadId: dto.leadId || null,
      dealId: dto.dealId || null,
      contactId: dto.contactId || null,
      senderId: user.id,
      sentAt: new Date(),
    });

    const saved = await this.messageRepository.save(message);

    // Timeline sync
    const targetType = dto.dealId
      ? TrackableType.DEAL
      : dto.leadId
      ? TrackableType.LEAD
      : dto.contactId
      ? TrackableType.CONTACT
      : null;
    const targetId = dto.dealId || dto.leadId || dto.contactId;

    if (targetType && targetId) {
      await this.activityService.create({
        organizationId: user.organizationId,
        trackableId: targetId,
        trackableType: targetType,
        action: ActionType.CREATE,
        parameters: {
          channel: 'whatsapp',
          direction: 'outbound',
          to: dto.toNumber,
          snippet: dto.body.slice(0, 80),
        },
        ownerId: user.id,
      });
    }

    // Outbound WhatsApp message counts as first response for SLA
    if (dto.leadId) {
      await this.slaService.markFirstResponse(
        dto.leadId,
        user.organizationId,
        saved.sentAt,
      );
    }
    if (dto.dealId) {
      await this.slaService.markFirstResponseForDeal(
        dto.dealId,
        user.organizationId,
        saved.sentAt,
      );
    }

    return saved;
  }

  /**
   * Dispatches an automated system message (e.g., instant welcome touch for web leads)
   * without requiring an active user context in CLS.
   */
  async sendSystemMessage(params: {
    organizationId: number;
    toNumber: string;
    body: string;
    leadId?: number;
    dealId?: number;
    contactId?: number;
    templateName?: string;
  }): Promise<WhatsAppMessage | null> {
    const settings = await this.settingsRepository.findOne({
      where: { organizationId: params.organizationId },
    });

    if (
      !settings ||
      !settings.enabled ||
      !settings.phoneNumberId ||
      !settings.accessToken
    ) {
      return null;
    }

    const cleanTo = params.toNumber.replace(/\D/g, '');
    if (!cleanTo) return null;

    let metaMessageId = `auto_${Date.now()}`;
    try {
      const url = `https://graph.facebook.com/v19.0/${settings.phoneNumberId}/messages`;
      const payload: Record<string, any> = {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: cleanTo,
        type: 'text',
        text: { body: params.body },
      };

      if (params.templateName) {
        payload.type = 'template';
        payload.template = {
          name: params.templateName,
          language: { code: 'en' },
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${settings.accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.messages?.[0]?.id) {
          metaMessageId = data.messages[0].id;
        }
      } else {
        const err = await response.text();
        this.logger.warn(`Meta API auto-message non-ok response: ${err}`);
      }
    } catch (e: any) {
      this.logger.error(`Failed to send automated WhatsApp message: ${e.message}`);
    }

    const message = this.messageRepository.create({
      organizationId: params.organizationId,
      messageId: metaMessageId,
      direction: WhatsAppMessageDirection.OUTBOUND,
      fromNumber: settings.businessPhoneNumber || 'WhatsApp',
      toNumber: params.toNumber,
      body: params.body,
      status: WhatsAppMessageStatus.SENT,
      templateName: params.templateName || null,
      leadId: params.leadId || null,
      dealId: params.dealId || null,
      contactId: params.contactId || null,
      sentAt: new Date(),
    });

    return await this.messageRepository.save(message);
  }

  async listMessages(dto: ListWhatsAppMessagesDto) {
    const user = this.currentUser();
    const take = dto.take ?? 50;
    const skip = dto.skip ?? 0;

    const qb = this.messageRepository
      .createQueryBuilder('msg')
      .leftJoinAndSelect('msg.sender', 'sender')
      .where('msg.organizationId = :orgId', { orgId: user.organizationId });

    if (dto.leadId) {
      qb.andWhere('msg.leadId = :leadId', { leadId: dto.leadId });
    }
    if (dto.dealId) {
      qb.andWhere('msg.dealId = :dealId', { dealId: dto.dealId });
    }
    if (dto.contactId) {
      qb.andWhere('msg.contactId = :contactId', { contactId: dto.contactId });
    }

    qb.orderBy('msg.sentAt', 'ASC')
      .skip(skip)
      .take(take);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, skip, take };
  }

  // ==================== WEBHOOKS ====================

  async verifyWebhookChallenge(query: {
    'hub.mode'?: string;
    'hub.verify_token'?: string;
    'hub.challenge'?: string;
  }): Promise<string> {
    const mode = query['hub.mode'];
    const token = query['hub.verify_token'];
    const challenge = query['hub.challenge'];

    if (mode === 'subscribe' && token && challenge) {
      const match = await this.settingsRepository.findOne({
        where: { webhookVerifyToken: token },
      });
      if (match) {
        return challenge;
      }
    }
    throw new ForbiddenException('Invalid verification token');
  }

  async handleWebhookPayload(payload: Record<string, any>) {
    const entries = payload?.entry || [];
    for (const entry of entries) {
      const changes = entry.changes || [];
      for (const change of changes) {
        const val = change.value;
        const phoneNumberId = val?.metadata?.phone_number_id;

        const settings = await this.settingsRepository.findOne({
          where: { phoneNumberId },
        });
        if (!settings) continue;

        // 1. Process delivery / read statuses
        if (val.statuses) {
          for (const s of val.statuses) {
            const wamid = s.id;
            const newStatus =
              s.status === 'delivered'
                ? WhatsAppMessageStatus.DELIVERED
                : s.status === 'read'
                ? WhatsAppMessageStatus.READ
                : s.status === 'failed'
                ? WhatsAppMessageStatus.FAILED
                : null;

            if (newStatus) {
              await this.messageRepository.update(
                { messageId: wamid, organizationId: settings.organizationId },
                { status: newStatus },
              );
            }
          }
        }

        // 2. Process incoming messages
        if (val.messages) {
          for (const m of val.messages) {
            const fromNum = m.from;
            const textBody = m.text?.body || '[Media message]';
            const wamid = m.id;

            // Lookup lead or contact by phone
            const { lead, contact } = await this.lookupByPhoneNumber(
              settings.organizationId,
              fromNum,
            );

            const incoming = this.messageRepository.create({
              organizationId: settings.organizationId,
              messageId: wamid,
              direction: WhatsAppMessageDirection.INBOUND,
              fromNumber: fromNum,
              toNumber: settings.businessPhoneNumber || 'Business',
              body: textBody,
              status: WhatsAppMessageStatus.DELIVERED,
              leadId: lead?.id || null,
              contactId: contact?.id || null,
              sentAt: new Date(Number(m.timestamp) * 1000 || Date.now()),
            });

            await this.messageRepository.save(incoming);

            // Activity timeline sync
            const targetType = lead
              ? TrackableType.LEAD
              : contact
              ? TrackableType.CONTACT
              : null;
            const targetId = lead?.id || contact?.id;

            if (targetType && targetId) {
              await this.activityService.create({
                organizationId: settings.organizationId,
                trackableId: targetId,
                trackableType: targetType,
                action: ActionType.CREATE,
                parameters: {
                  channel: 'whatsapp',
                  direction: 'inbound',
                  from: fromNum,
                  snippet: textBody.slice(0, 80),
                },
                ownerId: lead?.ownerId || contact?.ownerId || 0,
              });
            }

            // In-app notification
            const recipientUserId = lead?.ownerId || contact?.ownerId;
            if (recipientUserId) {
              await this.notificationService.create({
                organizationId: settings.organizationId,
                userId: recipientUserId,
                title: `New WhatsApp from ${lead?.leadName || contact?.firstName || fromNum}`,
                message: textBody.slice(0, 120),
                type: 'whatsapp_message',
                metadata: {
                  from: fromNum,
                  leadId: lead?.id,
                  contactId: contact?.id,
                },
              } as any);
            }
          }
        }
      }
    }
    return { success: true };
  }

  private async lookupByPhoneNumber(organizationId: number, rawPhone: string) {
    if (!rawPhone) return { lead: null, contact: null };

    const clean = rawPhone.replace(/\D/g, '');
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

  // ==================== TEMPLATES & AUTO-RESPONDER ====================

  renderTemplate(
    templateText: string,
    variables: Record<string, string | number | undefined | null>,
  ): string {
    let rendered = templateText;
    for (const [key, val] of Object.entries(variables)) {
      const strVal = val !== undefined && val !== null ? String(val) : '';
      const regex = new RegExp(`{{\\s*${key}\\s*}}`, 'gi');
      rendered = rendered.replace(regex, strVal);
    }
    return rendered;
  }

  async getInboundAutoReply(
    organizationId: number,
    variables: {
      firstName?: string;
      lastName?: string;
      fullName?: string;
      requirement?: string;
      companyName?: string;
      dealName?: string;
      ownerName?: string;
      slaMinutes?: number | string;
    },
  ): Promise<{ enabled: boolean; body: string } | null> {
    const settings = await this.settingsRepository.findOne({
      where: { organizationId },
    });
    if (!settings || !settings.enabled || settings.autoReplyEnabled === false) {
      return null;
    }

    const rawTemplate =
      settings.autoReplyTemplate ||
      'Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding "{{requirement}}" and our team will connect with you shortly.';

    const body = this.renderTemplate(rawTemplate, variables);
    return { enabled: true, body };
  }

  async listTemplates(): Promise<WhatsAppTemplate[]> {
    const user = this.currentUser();
    return this.templateRepository.find({
      where: { organizationId: user.organizationId },
      order: { createdAt: 'DESC' },
    });
  }

  async createTemplate(
    dto: CreateWhatsAppTemplateDto,
  ): Promise<WhatsAppTemplate> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    const template = this.templateRepository.create({
      ...dto,
      organizationId: user.organizationId,
      isActive: dto.isActive ?? true,
    });
    return this.templateRepository.save(template);
  }

  async updateTemplate(
    id: number,
    dto: UpdateWhatsAppTemplateDto,
  ): Promise<WhatsAppTemplate> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    const template = await this.templateRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });
    if (!template) {
      throw new NotFoundException(`WhatsApp template #${id} not found`);
    }
    Object.assign(template, dto);
    return this.templateRepository.save(template);
  }

  async removeTemplate(id: number): Promise<{ success: boolean }> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    const template = await this.templateRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });
    if (!template) {
      throw new NotFoundException(`WhatsApp template #${id} not found`);
    }
    await this.templateRepository.remove(template);
    return { success: true };
  }

  previewTemplate(dto: PreviewWhatsAppTemplateDto): { rendered: string } {
    const rendered = this.renderTemplate(dto.template, dto.variables || {});
    return { rendered };
  }
}
