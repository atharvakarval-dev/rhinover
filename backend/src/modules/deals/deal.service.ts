import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Optional,
  Inject,
  forwardRef,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, ILike, In, IsNull, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from './entities/deal.entity';
import { DealItem } from './entities/deal-item.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { KanbanDealDto } from './dto/kanban-deal.dto';
import { ListDealsDto } from './dto/list-deals.dto';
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
import { SlaStatus } from '../sla/enums/sla-status.enum';
import { ConversionService } from '../currency/conversion.service';
import { SlackService } from '../slack/slack.service';

interface DealChangeSet {
  old: Partial<Deal>;
  new: Partial<Deal>;
}

@Injectable()
export class DealService {
  private readonly logger = new Logger(DealService.name);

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
    private readonly conversionService: ConversionService,
    @Optional()
    @Inject(forwardRef(() => SlackService))
    private readonly slackService?: SlackService,
  ) {}

  async create(createDealParams: CreateDealDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const {
      companyIds,
      contactIds,
      customValues = {},
      items,
      ...dealData
    } = createDealParams;
    await this.validateReferences(createDealParams, currentUser.organizationId);

    // Resolve probability & stage dwell SLA from stage
    const stage = dealData.stageId
      ? await this.stageRepository.findOne({ where: { id: dealData.stageId } })
      : null;

    let probability = dealData.probability;
    if (probability === undefined && stage) {
      probability = stage.probability;
    }
    probability = probability ?? 100;

    const stageEnteredAt = new Date();
    let stageDwellDueAt: Date | null = null;
    let stageDwellStatus = SlaStatus.NOT_APPLICABLE;
    if (stage?.maxDwellHours && stage.maxDwellHours > 0) {
      stageDwellDueAt = new Date(
        stageEnteredAt.getTime() + stage.maxDwellHours * 3600 * 1000,
      );
      stageDwellStatus = SlaStatus.PENDING;
    }

    // Calculate items and total amount
    let computedAmount = dealData.amount ?? 0;
    let dealItemsToSave: Partial<DealItem>[] = [];
    if (items && items.length > 0) {
      computedAmount = 0;
      dealItemsToSave = items.map((it) => {
        const qty = Number(it.quantity) || 1;
        const price = Number(it.unitPrice) || 0;
        const disc = Number(it.discountPercentage) || 0;
        const tax = Number(it.taxPercentage) || 0;
        const itemTotal = qty * price * (1 - disc / 100) * (1 + tax / 100);
        computedAmount += itemTotal;
        return {
          productId: it.productId ?? null,
          name: it.name,
          description: it.description,
          quantity: qty,
          unitPrice: price,
          discountPercentage: disc,
          taxPercentage: tax,
          amount: Math.round(itemTotal * 100) / 100,
        };
      });
      computedAmount = Math.round(computedAmount * 100) / 100;
    }

    const expectedDealValue =
      dealData.expectedDealValue !== undefined
        ? dealData.expectedDealValue
        : Math.round(
            ((Number(computedAmount) * Number(probability)) / 100) * 100,
          ) / 100;

    const fx = await this.conversionService.dealFields(
      computedAmount,
      dealData.currency,
      currentUser.organizationId,
    );

    await this.dataSource.transaction(async (manager) => {
      const deal = manager.create(Deal, {
        ...dealData,
        amount: computedAmount,
        baseAmount: fx.baseAmount,
        baseCurrency: fx.baseCurrency,
        fxRate: fx.fxRate,
        fxRateAt: fx.fxRateAt,
        probability,
        expectedDealValue,
        stageEnteredAt,
        stageDwellDueAt,
        stageDwellStatus,
        organizationId: currentUser.organizationId,
        dealCompanies: companyIds?.map((companyId) => ({ companyId })),
        dealContacts: contactIds?.map((contactId) => ({ contactId })),
        dealItems: dealItemsToSave as DealItem[],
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

  async findAll(params: ListDealsDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const showArchived =
      params.archived === true ||
      params.archived === 'true' ||
      params.archived === '1';
    const qb = this.dealRepository
      .createQueryBuilder('deal')
      .leftJoinAndSelect('deal.owner', 'owner')
      .leftJoinAndSelect('deal.pipeline', 'pipeline')
      .leftJoinAndSelect('deal.stage', 'stage')
      .leftJoinAndSelect('deal.dealCompanies', 'dealCompanies')
      .leftJoinAndSelect('dealCompanies.company', 'company')
      .leftJoinAndSelect('deal.dealContacts', 'dealContacts')
      .leftJoinAndSelect('dealContacts.contact', 'contact')
      .leftJoinAndSelect('deal.dealItems', 'dealItems')
      .where('deal.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      });

    if (showArchived) {
      qb.withDeleted().andWhere('deal.deletedAt IS NOT NULL');
    } else {
      qb.andWhere('deal.deletedAt IS NULL');
    }

    if (params.pipelineId) {
      qb.andWhere('deal.pipelineId = :pipelineId', {
        pipelineId: params.pipelineId,
      });
    }
    if (params.stageId) {
      qb.andWhere('deal.stageId = :stageId', { stageId: params.stageId });
    }
    if (params.ownerId) {
      qb.andWhere('deal.ownerId = :ownerId', { ownerId: params.ownerId });
    }
    if (params.priority) {
      qb.andWhere('deal.priority = :priority', { priority: params.priority });
    }
    if (params.type) {
      qb.andWhere('deal.type = :type', { type: params.type });
    }
    if (params.search?.trim()) {
      const term = `%${params.search.trim()}%`;
      qb.andWhere(
        '(deal.name ILIKE :term OR company.name ILIKE :term OR contact.firstName ILIKE :term OR contact.lastName ILIKE :term)',
        { term },
      );
    }

    qb.orderBy('deal.createdAt', 'DESC')
      .skip(params.skip || 0)
      .take(params.take || 20);

    const [deals, total] = await qb.getManyAndCount();

    return {
      data: deals.map((d) => ({
        ...d,
        companies: d.dealCompanies?.map((dc) => dc.company).filter(Boolean),
        contacts: d.dealContacts?.map((dc) => dc.contact).filter(Boolean),
        items: d.dealItems || [],
      })),
      total,
      skip: params.skip || 0,
      take: params.take || 20,
    };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const deal = await this.dealRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
      },
      withDeleted: true,
      relations: {
        owner: true,
        pipeline: true,
        stage: true,
        dealCompanies: { company: true },
        dealContacts: { contact: true },
        dealItems: true,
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
      items: deal.dealItems || [],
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
    const { customValues = {}, items, ...dealParams } = updateDealParams;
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
      // Handle line items if updated
      if (items !== undefined) {
        await manager.delete(DealItem, { dealId: deal.id });
        let computedAmount = 0;
        const dealItemsToSave = items.map((it: any) => {
          const qty = Number(it.quantity) || 1;
          const price = Number(it.unitPrice) || 0;
          const disc = Number(it.discountPercentage) || 0;
          const tax = Number(it.taxPercentage) || 0;
          const itemTotal = qty * price * (1 - disc / 100) * (1 + tax / 100);
          computedAmount += itemTotal;
          return manager.create(DealItem, {
            dealId: deal.id,
            productId: it.productId ?? null,
            name: it.name,
            description: it.description,
            quantity: qty,
            unitPrice: price,
            discountPercentage: disc,
            taxPercentage: tax,
            amount: Math.round(itemTotal * 100) / 100,
          });
        });
        if (dealItemsToSave.length > 0) {
          await manager.save(dealItemsToSave);
        }
        deal.amount = Math.round(computedAmount * 100) / 100;
      }

      // Update probability and Stage Dwell SLA if stage changed
      if (
        dealParams.stageId &&
        dealParams.stageId !== deal.stageId
      ) {
        const newStage = await this.stageRepository.findOne({
          where: { id: dealParams.stageId },
        });
        if (newStage) {
          if (dealParams.probability === undefined) {
            deal.probability = newStage.probability;
          }
          deal.stageEnteredAt = new Date();
          deal.stageDwellBreachedAt = null;
          if (newStage.maxDwellHours && newStage.maxDwellHours > 0) {
            deal.stageDwellDueAt = new Date(
              deal.stageEnteredAt.getTime() + newStage.maxDwellHours * 3600 * 1000,
            );
            deal.stageDwellStatus = SlaStatus.PENDING;
          } else {
            deal.stageDwellDueAt = null;
            deal.stageDwellStatus = SlaStatus.NOT_APPLICABLE;
          }

          // Trigger Slack notifications if enabled
          if (this.slackService) {
            const isWon = newStage.name?.toLowerCase().includes('won') || newStage.probability === 100;
            const isLost = newStage.name?.toLowerCase().includes('lost');
            if (isWon) {
              this.slackService.sendNotification(currentUser.organizationId, {
                text: `🏆 Deal Won: *${deal.name}* (${deal.amount || 0} ${deal.currency || 'USD'})!`,
                blocks: [
                  {
                    type: 'header',
                    text: { type: 'plain_text', text: '🏆 Deal Won Celebration!', emoji: true },
                  },
                  {
                    type: 'section',
                    text: {
                      type: 'mrkdwn',
                      text: `*Deal:* ${deal.name}\n*Amount:* ${deal.amount || 0} ${deal.currency || 'USD'}\n*Stage:* ${newStage.name}`,
                    },
                  },
                ],
              }).catch((err) => this.logger.warn(`Failed to dispatch Slack alert: ${err.message}`));
            } else if (isLost) {
              this.slackService.sendNotification(currentUser.organizationId, {
                text: `❌ Deal Lost: *${deal.name}* (${deal.amount || 0} ${deal.currency || 'USD'})`,
              }).catch(() => {});
            }
          }
        }
      }
      if (dealParams.probability !== undefined) {
        deal.probability = dealParams.probability;
      }

      Object.assign(deal, dealParams);
      if (dealParams.closedLostReason) {
        deal.probability = 0;
        deal.stageDwellStatus = 'NOT_APPLICABLE' as typeof deal.stageDwellStatus;
        deal.stageDwellDueAt = null;
      } else if (dealParams.stageId && changes.new.stageId) {
        deal.closedLostReason = "";
        deal.closedLostNotes = "";
      }

      const amt = Number(deal.amount || 0);
      const prob = Number(deal.probability ?? 100);
      if (dealParams.expectedDealValue === undefined || dealParams.closedLostReason || changes.new.stageId) {
        deal.expectedDealValue =
          Math.round(((amt * prob) / 100) * 100) / 100;
      }

      if (
        dealParams.amount !== undefined ||
        dealParams.currency !== undefined ||
        items !== undefined
      ) {
        const fx = await this.conversionService.dealFields(
          deal.amount,
          deal.currency,
          currentUser.organizationId,
        );
        deal.baseAmount = fx.baseAmount;
        deal.baseCurrency = fx.baseCurrency;
        deal.fxRate = fx.fxRate;
        deal.fxRateAt = fx.fxRateAt;
      }

      await manager.save(deal);
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.DEAL,
        deal.id,
        customValues,
      );
      if (Object.keys(changes.new).length > 0 || items !== undefined) {
        await this.activityService.create(activity, manager);
      }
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
