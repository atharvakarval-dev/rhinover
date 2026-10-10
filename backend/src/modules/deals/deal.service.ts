import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, ILike, In, IsNull, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from './entities/deal.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { KanbanDealDto } from './dto/kanban-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { SearchDealDto } from './dto/search-deal.dto';
import { ActivityService } from '../activites/activity.service';
import { ActionType as ActivityActionType } from '../activites/enums/action-type.enum';
import { TrackableType as ActivityTrackableType } from '../activites/enums/trackable-type.enum';
import { RecipientType as ActivityRecipientType } from '../activites/enums/recipient-type.enum';
import { CreateActivityDto } from '../activites/dto/create-activity.dto';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { AssociationObjectType } from '../associations/association-object-type.enum';
import { CustomPropertyService } from '../custom-properties/custom-property.service';
import { CustomPropertyObjectType } from '../custom-properties/custom-property.enums';

interface DealChangeSet {
  old: Partial<Deal>;
  new: Partial<Deal>;
}

@Injectable()
export class DealService {
  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    private readonly activityService: ActivityService,
    private readonly dataSource: DataSource,
    private readonly customPropertyService: CustomPropertyService,
  ) {}

  async create(createDealParams: CreateDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const {
      companyIds,
      contactIds,
      customValues = {},
      ...dealData
    } = createDealParams;
    await this.validateReferences(createDealParams, currentUser.organizationId);

    await this.dataSource.transaction(async (manager) => {
      const deal = manager.create(Deal, {
        ...dealData,
        organizationId: currentUser.organizationId,
        dealCompanies: companyIds?.map((companyId) => ({ companyId })),
        dealContacts: contactIds?.map((contactId) => ({ contactId })),
      });

      await manager.save(deal);
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.DEAL,
        deal.id,
        customValues,
      );

      const recordAssociations = [
        ...(companyIds ?? []).map((companyId) => ({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.COMPANY,
          recordId: companyId,
          associatedType: AssociationObjectType.DEAL,
          associatedId: deal.id,
          createdBy: currentUser.id,
        })),
        ...(contactIds ?? []).map((contactId) => ({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.CONTACT,
          recordId: contactId,
          associatedType: AssociationObjectType.DEAL,
          associatedId: deal.id,
          createdBy: currentUser.id,
        })),
      ];
      if (recordAssociations.length > 0) {
        await manager.getRepository(RecordAssociation).save(recordAssociations);
      }

      await this.activityService.create(
        {
          organizationId: currentUser.organizationId,
          trackableId: deal.id,
          trackableType: ActivityTrackableType.DEAL,
          action: ActivityActionType.CREATE,
          parameters: {},
          ownerId: currentUser.id,
        },
        manager,
      );
    });

    return { message: 'Deal has been created successfully.' };
  }

  async search(params: SearchDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query } = params.filter || {};
    const filter = {
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
      ...(query && { name: ILike(`%${query}%`) }),
    };

    const [deals, total] = await this.dealRepository.findAndCount({
      where: filter,
      take: params.take,
      skip: params.skip,
      order: { name: 'ASC' },
    });

    return { deals, total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const deal = await this.dealRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
      relations: {
        owner: true,
        pipeline: true,
        stage: true,
        dealCompanies: { company: true },
        dealContacts: { contact: true },
      },
    });
    if (!deal) throw new NotFoundException('Deal not found.');

    return {
      ...deal,
      companies: deal.dealCompanies?.map((dealCompany) => ({
        ...dealCompany.company,
      })),
      contacts: deal.dealContacts?.map((dealContact) => ({
        ...dealContact.contact,
        isPrimary: dealContact.isPrimary,
        buyingRole: dealContact.buyingRole,
      })),
    };
  }

  async findById(id: number): Promise<Deal> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const deal = await this.dealRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    if (!deal) throw new NotFoundException('Deal not found.');
    return deal;
  }

  async update(id: number, updateDealParams: UpdateDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues = {}, ...dealParams } = updateDealParams;
    const deal = await this.findById(id);
    await this.validateReferences(
      {
        ...dealParams,
        pipelineId: dealParams.pipelineId ?? deal.pipelineId,
        stageId: dealParams.stageId ?? deal.stageId,
      },
      currentUser.organizationId,
    );

    const changes: DealChangeSet = { old: {}, new: {} };
    const updateEntries = Object.entries(dealParams) as Array<
      [keyof Deal, unknown]
    >;
    updateEntries.forEach(([key, value]) => {
      const currentValue = deal[key];
      if (currentValue !== value) {
        Object.assign(changes.old, { [key]: currentValue });
        Object.assign(changes.new, { [key]: value });
      }
    });

    const activity: CreateActivityDto = {
      organizationId: currentUser.organizationId,
      trackableId: deal.id,
      trackableType: ActivityTrackableType.DEAL,
      action: ActivityActionType.UPDATE,
      parameters: changes,
      ownerId: currentUser.id,
    };
    if (changes.new.ownerId) {
      activity.action = ActivityActionType.ASSIGN;
      activity.recipientId = changes.new.ownerId;
      activity.recipientType = ActivityRecipientType.USER;
    }
    if (changes.new.stageId) {
      activity.action = ActivityActionType.MOVE;
      activity.recipientId = changes.new.stageId;
      activity.recipientType = ActivityRecipientType.STAGE;
    }

    await this.dataSource.transaction(async (manager) => {
      Object.assign(deal, dealParams);
      await manager.save(deal);
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.DEAL,
        deal.id,
        customValues,
      );
      await this.activityService.create(activity, manager);
    });
    return { message: 'Deal has been updated successfully.' };
  }

  async remove(id: number) {
    const deal = await this.findById(id);
    await this.dealRepository.softRemove(deal);
    return { message: 'Deal has been archived.' };
  }

  async restore(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const deal = await this.dealRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      withDeleted: true,
      select: ['id', 'deletedAt'],
    });
    if (!deal) throw new NotFoundException('Deal not found.');
    if (deal.deletedAt) {
      await this.dealRepository.restore({
        id,
        organizationId: currentUser.organizationId,
      });
    }
    return { message: 'Deal has been restored.' };
  }

  async findKanban(params: KanbanDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query, stageId, ownerId, createdAt } = params.filter || {};
    const filter = {
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
      ...(query && { name: ILike(`%${query}%`) }),
      ...(stageId && { stageId }),
      ...(ownerId && { ownerId }),
      ...(createdAt?.from &&
        createdAt?.to && {
          createdAt: Between(createdAt.from, createdAt.to),
        }),
    };
    const [deals, total] = await this.dealRepository.findAndCount({
      where: filter,
      take: params.take,
      skip: params.skip,
      order: { updatedAt: 'DESC' },
      relations: {
        owner: true,
        dealCompanies: { company: true },
        dealContacts: { contact: true },
      },
    });
    const dealsWithRelations = deals.map((deal) => ({
      ...deal,
      companies:
        deal.dealCompanies.map((dealCompany) => dealCompany.company) || [],
      contacts: deal.dealContacts.map((dealContact) => ({
        ...dealContact.contact,
        isPrimary: dealContact.isPrimary,
        buyingRole: dealContact.buyingRole,
      })),
    }));

    return { deals: dealsWithRelations, total };
  }

  async isValidIds(ids: number[]): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const count = await this.dealRepository.count({
      where: {
        id: In(ids),
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    return count === ids.length;
  }

  async findByIds(ids: number[]): Promise<Deal[]> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const deals = await this.dealRepository.findBy({
      id: In(ids),
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
    });
    return deals;
  }

  private async validateReferences(
    params: Pick<CreateDealDto, 'pipelineId' | 'stageId'> &
      Partial<Pick<CreateDealDto, 'ownerId' | 'companyIds' | 'contactIds'>>,
    organizationId: number,
  ) {
    const pipeline = await this.pipelineRepository.findOne({
      where: { id: params.pipelineId, organizationId },
      select: ['id'],
    });
    if (!pipeline) throw new BadRequestException('Invalid deal pipeline.');

    const stage = await this.stageRepository.findOne({
      where: { id: params.stageId, pipelineId: params.pipelineId },
      select: ['id'],
    });
    if (!stage)
      throw new BadRequestException(
        'Invalid deal stage for the selected pipeline.',
      );

    if (params.ownerId !== undefined && params.ownerId !== null) {
      const membership = await this.organizationUserRepository.findOne({
        where: { userId: params.ownerId, organizationId },
      });
      if (!membership) throw new BadRequestException('Invalid deal owner.');
    }

    await Promise.all([
      this.validateRelatedIds(
        this.companyRepository,
        params.companyIds,
        organizationId,
        'company',
      ),
      this.validateRelatedIds(
        this.contactRepository,
        params.contactIds,
        organizationId,
        'contact',
      ),
    ]);
  }

  private async validateRelatedIds<
    T extends { id: number; organizationId: number; deletedAt: Date | null },
  >(
    repository: Repository<T>,
    ids: number[] | undefined,
    organizationId: number,
    label: string,
  ) {
    if (ids === undefined || ids.length === 0) return;
    const uniqueIds = [...new Set(ids)];
    const count = await repository
      .createQueryBuilder('related')
      .where('related.id IN (:...ids)', { ids: uniqueIds })
      .andWhere('related.organizationId = :organizationId', {
        organizationId,
      })
      .andWhere('related.deletedAt IS NULL')
      .getCount();
    if (count !== uniqueIds.length)
      throw new BadRequestException(`One or more deal ${label}s are invalid.`);
  }
}
