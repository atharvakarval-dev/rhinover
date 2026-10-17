import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { randomBytes } from 'crypto';

import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { SdkApiKey } from './entities/sdk-api-key.entity';
import { SubmitDealDto } from './dto/sdk-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Lead } from '../leads/entities/lead.entity';
import { User } from '../users/entities/user.entity';
import { LeadStatus, LeadTemperature } from '../leads/enums/lead-status.enum';
import { TerritoryService } from '../territories/territory.service';
import { SlaService } from '../sla/sla.service';
import { SlaStatus } from '../sla/enums/sla-status.enum';
import { WhatsAppService } from '../whatsapp/whatsapp.service';
import { NotificationService } from '../notifications/notification.service';

interface SdkTenantContext {
  organizationId: number;
  pipelineId?: number;
}

const DEFAULT_FLOW = [
  {
    key: 'firstName',
    label: 'What is your name?',
    type: 'text',
    required: true,
  },
  { key: 'email', label: 'What is your email?', type: 'email', required: true },
  {
    key: 'phone',
    label: 'What is your phone number?',
    type: 'tel',
    required: false,
  },
  {
    key: 'requirement',
    label: 'How can we help you?',
    type: 'textarea',
    required: false,
  },
];

function parseName(fullName: string) {
  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.length ? rest.at(-1) : undefined };
}

@Injectable()
export class SdkService {
  private readonly logger = new Logger(SdkService.name);

  constructor(
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    @InjectRepository(SdkApiKey)
    private readonly sdkApiKeyRepository: Repository<SdkApiKey>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    private readonly territoryService: TerritoryService,
    private readonly slaService: SlaService,
    private readonly whatsAppService: WhatsAppService,
    private readonly notificationService: NotificationService,
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
  ) {}

  async generateApiKey(pipelineId?: number) {
    const { id: userId, organizationId } = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    );
    const apiKey = `rsk_${userId}_${organizationId}_${randomBytes(16).toString('hex')}`;
    const record = this.sdkApiKeyRepository.create({
      apiKey,
      organizationId,
      pipelineId,
      isActive: true,
    });
    await this.sdkApiKeyRepository.save(record);
    return { apiKey };
  }

  async getApiKeys() {
    const { organizationId, id: userId } = this.cls.get<CurrentUserContext>(
      Auth.CURRENT_USER,
    );
    let keys = await this.sdkApiKeyRepository.find({
      where: { organizationId, isActive: true },
      order: { createdAt: 'DESC' },
    });

    if (!keys || keys.length === 0) {
      const apiKey = `rsk_${userId}_${organizationId}_${randomBytes(16).toString('hex')}`;
      const record = this.sdkApiKeyRepository.create({
        apiKey,
        organizationId,
        isActive: true,
      });
      await this.sdkApiKeyRepository.save(record);
      keys = [record];
    }

    return keys;
  }

  getConfig() {
    return { flow: DEFAULT_FLOW };
  }

  async submitDeal(submitDealParams: SubmitDealDto) {
    const { organizationId, pipelineId } = this.cls.get<SdkTenantContext>(
      Auth.SDK_TENANT,
    );
    const pipeline = await this.pipelineRepository.findOne({
      where: pipelineId
        ? { id: pipelineId, organizationId }
        : { organizationId },
      relations: ['stages'],
      order: { createdAt: 'ASC' },
    });
    if (!pipeline)
      throw new NotFoundException('No pipeline found for this organization.');
    pipeline.stages = (pipeline.stages ?? []).sort(
      (currentStage, nextStage) =>
        currentStage.sequenceNo - nextStage.sequenceNo,
    );
    const firstStage = pipeline.stages?.[0];
    if (!firstStage) {
      throw new NotFoundException('No active stages found in pipeline.');
    }

    // 1. Intelligent owner routing (Territory / Round-Robin)
    let assignedOwnerId: number | null = null;
    try {
      const routeResult = await this.territoryService.routeLead(
        { country: undefined, territory: undefined },
        organizationId,
      );
      if (routeResult?.ownerId) {
        assignedOwnerId = routeResult.ownerId;
      }
    } catch {
      // Fallback if territories aren't configured
    }

    if (!assignedOwnerId) {
      const orgUsers = await this.organizationUserRepository.find({
        where: { organizationId },
        order: { id: 'ASC' },
      });
      if (orgUsers.length > 0) {
        // Round-robin selection based on timestamp
        const index = Math.floor(Math.random() * orgUsers.length);
        assignedOwnerId = orgUsers[index].userId;
      } else {
        // Fallback: pick any user in the system to satisfy not-null constraint on contact owner_id
        const fallbackUser = await this.dataSource.getRepository(User).findOne({
          order: { id: 'ASC' },
        });
        if (fallbackUser) {
          assignedOwnerId = fallbackUser.id;
        }
      }
    }

    const { firstName, lastName } = parseName(submitDealParams.firstName);
    const requirementSnippet = (submitDealParams.requirement || 'Web Inquiry').trim().slice(0, 60);

    let createdDealId: number | null = null;
    let createdLeadId: number | null = null;
    let dueAtTime: Date | null = null;

    // 2. Transactional persistence: Contact + Lead + Deal + DealContact + SLA
    await this.dataSource.transaction(async (manager) => {
      let contact = await manager.findOne(Contact, {
        where: { email: submitDealParams.email, organizationId },
      });

      if (!contact) {
        contact = manager.create(Contact, {
          firstName,
          lastName,
          email: submitDealParams.email,
          contactNumber: submitDealParams.phone,
          organizationId,
          ownerId: assignedOwnerId ?? undefined,
        });
        await manager.save(contact);
      }

      // Create linked Lead to feed Speed-to-Lead tracking
      const lead = manager.create(Lead, {
        leadName: submitDealParams.firstName,
        firstName,
        lastName,
        email: submitDealParams.email,
        contactNumber: submitDealParams.phone,
        source: 'MAGNET_SDK',
        organizationId,
        ownerId: assignedOwnerId,
        status: LeadStatus.NEW,
        leadTemperature: LeadTemperature.HOT,
        converted: true,
      });
      await manager.save(lead);
      createdLeadId = lead.id;

      // Attach organization SLA policy to lead
      await this.slaService.applyPolicyToLead(lead, manager);
      dueAtTime = lead.slaDueAt;

      // Compute stage dwell SLA if initial stage has limit
      const stageEnteredAt = new Date();
      let stageDwellDueAt: Date | null = null;
      let stageDwellStatus = SlaStatus.NOT_APPLICABLE;
      if (firstStage.maxDwellHours && firstStage.maxDwellHours > 0) {
        stageDwellDueAt = new Date(
          stageEnteredAt.getTime() + firstStage.maxDwellHours * 3600 * 1000,
        );
        stageDwellStatus = SlaStatus.PENDING;
      }

      // Create Deal with synchronized SLA tracking
      const deal = manager.create(Deal, {
        name: `${submitDealParams.firstName} — ${requirementSnippet}`,
        organizationId,
        pipelineId: pipeline.id,
        stageId: firstStage.id,
        ownerId: assignedOwnerId ?? undefined,
        source: 'MAGNET_SDK',
        priority: 'high',
        slaPolicyId: lead.slaPolicyId,
        slaDueAt: lead.slaDueAt,
        slaStatus: lead.slaStatus || SlaStatus.PENDING,
        stageEnteredAt,
        stageDwellDueAt,
        stageDwellStatus,
      });
      await manager.save(deal);
      createdDealId = deal.id;

      // Connect Lead to Deal
      lead.convertedDealId = deal.id;
      lead.convertedContactId = contact.id;
      await manager.save(lead);

      await manager.save(
        manager.create(DealContact, {
          dealId: deal.id,
          contactId: contact.id,
          isPrimary: true,
        }),
      );
    });

    // 3. Post-transaction async triggers (Rep Notification + Instant WhatsApp Warm Touch)
    const dueLabel = dueAtTime
      ? new Date(dueAtTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : 'shortly';

    if (assignedOwnerId && createdDealId) {
      try {
        await this.notificationService.create({
          organizationId,
          userId: assignedOwnerId,
          title: `⚡ Speed-to-Lead: ${submitDealParams.firstName}`,
          message: `New inquiry from MagnetSDK! Need: "${requirementSnippet}". Response SLA due by ${dueLabel}.`,
          type: 'DEAL_ASSIGNED',
          meta: { dealId: createdDealId, link: `/deals/${createdDealId}` },
        });
      } catch (err: any) {
        this.logger.warn(`Failed to dispatch deal assignment notification: ${err?.message || err}`);
      }
    }

    // 4. Automated WhatsApp Welcome Greeting (using customizable inbound template)
    if (submitDealParams.phone) {
      try {
        const autoReply = await this.whatsAppService.getInboundAutoReply(
          organizationId,
          {
            firstName,
            lastName,
            fullName: submitDealParams.firstName,
            requirement: requirementSnippet,
            dealName: `${submitDealParams.firstName} — ${requirementSnippet}`,
            slaMinutes: dueLabel,
          },
        );

        if (autoReply?.enabled) {
          await this.whatsAppService.sendSystemMessage({
            organizationId,
            toNumber: submitDealParams.phone,
            body: autoReply.body,
            leadId: createdLeadId ?? undefined,
            dealId: createdDealId ?? undefined,
          });
        }
      } catch (err: any) {
        this.logger.warn(`Automated WhatsApp greeting failed: ${err?.message || err}`);
      }
    }

    return {
      message: 'Deal has been submitted successfully.',
      dealId: createdDealId,
      leadId: createdLeadId,
    };
  }
}
