import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Lead } from './entities/lead.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { SearchLeadDto } from './dto/search-lead.dto';
import { ConvertToDealDto } from './dto/convert-to-deal.dto';
import { LeadStatus, LeadTemperature } from './enums/lead-status.enum';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { AssociationObjectType } from '../associations/association-object-type.enum';
import { ActivityService } from '../activites/activity.service';
import { ActionType as ActivityActionType } from '../activites/enums/action-type.enum';
import { TrackableType as ActivityTrackableType } from '../activites/enums/trackable-type.enum';
import { CustomPropertyService } from '../custom-properties/custom-property.service';
import { CustomPropertyObjectType } from '../custom-properties/custom-property.enums';
import { TerritoryService } from '../territories/territory.service';
import { SlaService } from '../sla/sla.service';

@Injectable()
export class LeadService {
  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    private readonly activityService: ActivityService,
    private readonly customPropertyService: CustomPropertyService,
    private readonly territoryService: TerritoryService,
    private readonly slaService: SlaService,
    private readonly dataSource: DataSource,
  ) {}

  private async assertOwnerInOrganization(
    ownerId: number | null | undefined,
    organizationId: number,
  ): Promise<void> {
    if (ownerId === undefined || ownerId === null) return;
    const membership = await this.organizationUserRepository.findOne({
      where: { userId: ownerId, organizationId },
      select: { id: true },
    });
    if (!membership) {
      throw new BadRequestException('Invalid lead owner.');
    }
  }

  private resolveLeadName(
    firstName?: string,
    lastName?: string,
    companyName?: string,
    email?: string,
    phone?: string,
  ): string {
    const parts = [firstName, lastName].map((s) => s?.trim()).filter(Boolean);
    if (parts.length > 0) {
      return parts.join(' ');
    }
    if (companyName?.trim()) {
      return companyName.trim();
    }
    if (email?.trim()) {
      return email.trim().split('@')[0];
    }
    return phone?.trim() || 'Unnamed Lead';
  }

  async create(createLeadDto: CreateLeadDto): Promise<Lead> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues, ...leadData } = createLeadDto;

    if (![leadData.leadName, leadData.firstName, leadData.lastName,
      leadData.companyName, leadData.email, leadData.phone].some(value => value?.trim())) {
      throw new BadRequestException('Enter a name, company, email or phone number.');
    }
    const leadName =
      leadData.leadName?.trim() ||
      this.resolveLeadName(
        leadData.firstName,
        leadData.lastName,
        leadData.companyName,
        leadData.email,
        leadData.phone,
      );

    await this.assertOwnerInOrganization(
      leadData.ownerId,
      currentUser.organizationId,
    );

    let resolvedOwnerId = leadData.ownerId;
    let resolvedTerritory = leadData.territory;
    let routingReason: string | null = null;

    if (!resolvedOwnerId || createLeadDto.autoRoute) {
      const routing = await this.territoryService.routeLead(
        {
          territory: leadData.territory,
          country: leadData.country,
          industry: leadData.industry,
        },
        currentUser.organizationId,
      );

      if (routing.ownerId) {
        resolvedOwnerId = routing.ownerId;
        resolvedTerritory = routing.territoryName || resolvedTerritory;
        routingReason = routing.reason;
      }
    }

    const finalOwnerId = resolvedOwnerId ?? currentUser.id;

    return await this.dataSource.transaction(async (manager) => {
      const lead = manager.create(Lead, {
        ...leadData,
        leadName,
        territory: resolvedTerritory,
        organizationId: currentUser.organizationId,
        ownerId: finalOwnerId,
        status: leadData.status || LeadStatus.NEW,
        leadTemperature: leadData.leadTemperature || LeadTemperature.WARM,
      });

      const saved = await manager.save(lead);

      await this.activityService.create(
        {
          organizationId: currentUser.organizationId,
          trackableId: saved.id,
          trackableType: ActivityTrackableType.LEAD,
          action: ActivityActionType.CREATE,
          parameters: {
            leadName: saved.leadName,
            ...(routingReason ? { routing: routingReason } : {}),
          },
          ownerId: currentUser.id,
        },
        manager,
      );

      if (customValues) {
        await this.customPropertyService.setValuesInTransaction(
          manager,
          CustomPropertyObjectType.LEAD,
          saved.id,
          customValues,
        );
      }

      await this.slaService.applyPolicyToLead(saved, manager);

      return saved;
    });
  }

  async findAll(query: SearchLeadDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const showArchived =
      query.archived === true ||
      query.archived === 'true' ||
      query.archived === '1';
    const qb = this.leadRepository
      .createQueryBuilder('lead')
      .leftJoinAndSelect('lead.owner', 'owner')
      .leftJoinAndSelect('lead.convertedDeal', 'convertedDeal')
      .where('lead.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      });

    if (showArchived) {
      qb.withDeleted().andWhere('lead.deletedAt IS NOT NULL');
    } else {
      qb.andWhere('lead.deletedAt IS NULL');
    }

    if (query.converted !== undefined && query.converted !== '') {
      const isConverted =
        query.converted === true ||
        query.converted === 'true' ||
        query.converted === '1';
      qb.andWhere('lead.converted = :converted', { converted: isConverted });
    }

    if (query.status) {
      qb.andWhere('lead.status = :status', { status: query.status });
    }

    if (query.temperature) {
      qb.andWhere('lead.leadTemperature = :temperature', {
        temperature: query.temperature,
      });
    }

    if (query.source) {
      qb.andWhere('lead.source = :source', { source: query.source });
    }

    if (query.ownerId) {
      qb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });
    }

    if (query.search?.trim()) {
      const term = `%${query.search.trim()}%`;
      qb.andWhere(
        '(lead.leadName ILIKE :term OR lead.firstName ILIKE :term OR lead.lastName ILIKE :term OR lead.email ILIKE :term OR lead.companyName ILIKE :term OR lead.phone ILIKE :term)',
        { term },
      );
    }

    qb.orderBy('lead.createdAt', 'DESC')
      .skip(query.skip || 0)
      .take(query.take || 20);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      total,
      skip: query.skip || 0,
      take: query.take || 20,
    };
  }

  async findOne(id: number): Promise<Lead> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const lead = await this.leadRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      relations: [
        'owner',
        'convertedDeal',
        'convertedContact',
        'convertedCompany',
      ],
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    return lead;
  }

  async getKanban() {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const leads = await this.leadRepository.find({
      where: {
        organizationId: currentUser.organizationId,
        converted: false,
      },
      relations: ['owner'],
      order: { createdAt: 'DESC' },
    });

    const columns: Record<LeadStatus, Lead[]> = {
      [LeadStatus.NEW]: [],
      [LeadStatus.CONTACTED]: [],
      [LeadStatus.IN_PROGRESS]: [],
      [LeadStatus.QUALIFIED]: [],
      [LeadStatus.UNQUALIFIED]: [],
      [LeadStatus.LOST]: [],
    };

    for (const lead of leads) {
      if (columns[lead.status]) {
        columns[lead.status].push(lead);
      } else {
        columns[LeadStatus.NEW].push(lead);
      }
    }

    return Object.entries(columns).map(([status, items]) => ({
      status,
      count: items.length,
      items,
    }));
  }

  async update(id: number, updateLeadDto: UpdateLeadDto): Promise<Lead> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const lead = await this.leadRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    const { customValues, ...leadData } = updateLeadDto;

    if (leadData.ownerId !== undefined && leadData.ownerId !== lead.ownerId) {
      await this.assertOwnerInOrganization(
        leadData.ownerId,
        currentUser.organizationId,
      );
    }

    const result = await this.dataSource.transaction(async (manager) => {
      const oldStatus = lead.status;
      const oldOwnerId = lead.ownerId;

      Object.assign(lead, leadData);

      if (leadData.firstName || leadData.lastName || leadData.companyName) {
        lead.leadName =
          leadData.leadName ||
          this.resolveLeadName(
            lead.firstName,
            lead.lastName,
            lead.companyName,
            lead.email,
          );
      }

      const updated = await manager.save(lead);

      if (leadData.status && leadData.status !== oldStatus) {
        await this.activityService.create(
          {
            organizationId: currentUser.organizationId,
            trackableId: updated.id,
            trackableType: ActivityTrackableType.LEAD,
            action: ActivityActionType.UPDATE,
            parameters: {
              field: 'status',
              from: oldStatus,
              to: leadData.status,
            },
            ownerId: currentUser.id,
          },
          manager,
        );
      }

      if (leadData.ownerId && leadData.ownerId !== oldOwnerId) {
        await this.activityService.create(
          {
            organizationId: currentUser.organizationId,
            trackableId: updated.id,
            trackableType: ActivityTrackableType.LEAD,
            action: ActivityActionType.ASSIGN,
            parameters: { ownerId: leadData.ownerId },
            ownerId: currentUser.id,
          },
          manager,
        );
      }

      if (customValues && Object.keys(customValues).length > 0) {
        await this.customPropertyService.saveRecordValuesInTransaction(
          manager,
          CustomPropertyObjectType.LEAD,
          updated.id,
          customValues,
        );
      }

      return updated;
    });

    // Moving a lead out of NEW counts as the first response for SLA purposes.
    // Runs after the transaction commits to avoid row-lock contention.
    if (
      leadData.status &&
      leadData.status !== LeadStatus.NEW &&
      leadData.status !== LeadStatus.LOST
    ) {
      await this.slaService.markFirstResponse(id, currentUser.organizationId);
    }

    return result;
  }

  async restore(id: number) {
    const { organizationId } = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const result = await this.leadRepository.restore({ id, organizationId });
    if (!result.affected) throw new NotFoundException('Lead not found.');
    return { success: true };
  }

  async permanentDelete(id: number): Promise<{ success: boolean }> {
    const { organizationId } = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const lead = await this.leadRepository.findOne({
      where: { id, organizationId },
      withDeleted: true,
    });
    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }
    await this.leadRepository.delete({ id, organizationId });
    return { success: true };
  }

  async archive(id: number): Promise<{ success: boolean }> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const lead = await this.leadRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    lead.deletedAt = new Date();
    await this.leadRepository.save(lead);

    await this.activityService.create({
      organizationId: currentUser.organizationId,
      trackableId: lead.id,
      trackableType: ActivityTrackableType.LEAD,
      action: ActivityActionType.DELETE,
      parameters: { leadName: lead.leadName },
      ownerId: currentUser.id,
    });

    return { success: true };
  }

  async convertToDeal(id: number, dto: ConvertToDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const lead = await this.leadRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });

    if (!lead) {
      throw new NotFoundException(`Lead with id ${id} not found`);
    }

    if (lead.converted) {
      throw new ConflictException(
        `Lead ${lead.leadName} has already been converted to Deal #${lead.convertedDealId}`,
      );
    }

    await this.assertOwnerInOrganization(
      dto.ownerId,
      currentUser.organizationId,
    );

    // Verify pipeline and stage
    const pipeline = await this.pipelineRepository.findOne({
      where: { id: dto.pipelineId, organizationId: currentUser.organizationId },
    });
    if (!pipeline) {
      throw new BadRequestException(`Pipeline #${dto.pipelineId} not found`);
    }

    const stage = await this.stageRepository.findOne({
      where: { id: dto.stageId, pipelineId: dto.pipelineId },
    });
    if (!stage) {
      throw new BadRequestException(
        `Stage #${dto.stageId} does not belong to Pipeline #${dto.pipelineId}`,
      );
    }

    return await this.dataSource.transaction(async (manager) => {
      // 0. Lock the lead row so concurrent conversions cannot both succeed.
      const lockedLead = await manager.findOne(Lead, {
        where: { id, organizationId: currentUser.organizationId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!lockedLead) {
        throw new NotFoundException(`Lead with id ${id} not found`);
      }
      if (lockedLead.converted) {
        throw new ConflictException(
          `Lead ${lockedLead.leadName} has already been converted to Deal #${lockedLead.convertedDealId}`,
        );
      }
      Object.assign(lead, lockedLead);

      // 1. Resolve or Create Company
      let company: Company | null = null;
      if (dto.existingCompanyId) {
        company = await manager.findOne(Company, {
          where: {
            id: dto.existingCompanyId,
            organizationId: currentUser.organizationId,
          },
        });
        if (!company) {
          throw new BadRequestException(
            `Company #${dto.existingCompanyId} not found`,
          );
        }
      } else if (
        dto.createCompany !== false &&
        (dto.companyName || lead.companyName)
      ) {
        const companyName = (dto.companyName || lead.companyName)!.trim();
        const domain = lead.website
          ? lead.website.replace(/^https?:\/\//i, '').split('/')[0]
          : `${companyName.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`;

        // Check if company exists by domain or name
        company = await manager.findOne(Company, {
          where: [
            { organizationId: currentUser.organizationId, name: companyName },
            { organizationId: currentUser.organizationId, domain },
          ],
        });

        if (!company) {
          company = manager.create(Company, {
            name: companyName,
            domain,
            industry: lead.industry || undefined,
            organizationId: currentUser.organizationId,
            ownerId: dto.ownerId || lead.ownerId || currentUser.id,
          });
          company = await manager.save(company);
        }
      }

      // 2. Resolve or Create Contact
      let contact: Contact | null = null;
      let contactCreated = false;
      if (dto.existingContactId) {
        contact = await manager.findOne(Contact, {
          where: {
            id: dto.existingContactId,
            organizationId: currentUser.organizationId,
          },
        });
        if (!contact) {
          throw new BadRequestException(
            `Contact #${dto.existingContactId} not found`,
          );
        }
      } else if (
        dto.createContact !== false &&
        (lead.email || lead.firstName || lead.lastName)
      ) {
        const email = lead.email?.trim();
        if (email) {
          contact = await manager.findOne(Contact, {
            where: { email, organizationId: currentUser.organizationId },
          });
        }

        if (!contact) {
          contact = manager.create(Contact, {
            firstName: lead.firstName || lead.leadName || 'Contact',
            lastName: lead.lastName || undefined,
            email: lead.email || `${Date.now()}@placeholder.rhinover.com`,
            contactNumber: lead.phone || undefined,
            jobTitle: lead.jobTitle || undefined,
            companyId: company?.id || undefined,
            companyName: company?.name || lead.companyName || undefined,
            organizationId: currentUser.organizationId,
            ownerId: dto.ownerId || lead.ownerId || currentUser.id,
            originalSource: lead.source || undefined,
          });
          contact = await manager.save(contact);
          contactCreated = true;
        }
      }

      // 3. Create Deal
      const dealName =
        dto.dealName?.trim() ||
        (company ? `${company.name} - Deal` : `${lead.leadName} - Deal`);

      const deal = manager.create(Deal, {
        name: dealName,
        organizationId: currentUser.organizationId,
        pipelineId: dto.pipelineId,
        stageId: dto.stageId,
        ownerId: dto.ownerId || lead.ownerId || currentUser.id,
        amount: dto.amount ?? 0,
        currency: dto.currency || 'USD',
        closeDate: dto.closeDate ? new Date(dto.closeDate) : undefined,
        dealCompanies: company ? [{ companyId: company.id }] : [],
        dealContacts: contact ? [{ contactId: contact.id }] : [],
      });

      const savedDeal = await manager.save(deal);

      // 3b. Generic record associations, matching DealService/ContactService.
      const associations: Partial<RecordAssociation>[] = [];
      if (company) {
        associations.push({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.COMPANY,
          recordId: company.id,
          associatedType: AssociationObjectType.DEAL,
          associatedId: savedDeal.id,
          createdBy: currentUser.id,
        });
      }
      if (contact) {
        associations.push({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.CONTACT,
          recordId: contact.id,
          associatedType: AssociationObjectType.DEAL,
          associatedId: savedDeal.id,
          createdBy: currentUser.id,
        });
      }
      if (contact && company && contactCreated) {
        associations.push({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.CONTACT,
          recordId: contact.id,
          associatedType: AssociationObjectType.COMPANY,
          associatedId: company.id,
          createdBy: currentUser.id,
        });
      }
      if (associations.length > 0) {
        await manager.getRepository(RecordAssociation).save(associations);
      }

      // 4. Mark Lead as Converted
      lead.converted = true;
      lead.status = LeadStatus.QUALIFIED;
      lead.convertedDealId = savedDeal.id;
      lead.convertedContactId = contact?.id || null;
      lead.convertedCompanyId = company?.id || null;
      lead.convertedAt = new Date();
      await manager.save(lead);

      // 5. Activity Log
      await this.activityService.create(
        {
          organizationId: currentUser.organizationId,
          trackableId: savedDeal.id,
          trackableType: ActivityTrackableType.DEAL,
          action: ActivityActionType.CREATE,
          parameters: {
            convertedFromLeadId: lead.id,
            leadName: lead.leadName,
          },
          ownerId: currentUser.id,
        },
        manager,
      );

      await this.activityService.create(
        {
          organizationId: currentUser.organizationId,
          trackableId: lead.id,
          trackableType: ActivityTrackableType.LEAD,
          action: ActivityActionType.UPDATE,
          parameters: {
            convertedToDealId: savedDeal.id,
            dealName: savedDeal.name,
          },
          ownerId: currentUser.id,
        },
        manager,
      );

      return {
        lead,
        deal: savedDeal,
        contact,
        company,
      };
    });
  }
}
