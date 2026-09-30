import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, DataSource, ILike, In, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from './entities/deal.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { CreateDealDto } from './dto/create-deal.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { KanbanDealDto } from './dto/kanban-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { SearchDealDto } from './dto/search-deal.dto';
import { ActivityService } from '../activites/activity.service';
import { ActionType as ActivityActionType } from '../activites/enums/action-type.enum';
import { TrackableType as ActivityTrackableType } from '../activites/enums/trackable-type.enum';
import { RecipientType as ActivityRecipientType } from '../activites/enums/recipient-type.enum';
import { CreateActivityDto } from '../activites/dto/create-activity.dto';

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
        private readonly activityService: ActivityService,
        private readonly dataSource: DataSource,
    ) { }

    async create(createDealParams: CreateDealDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { companyIds, contactIds, ...dealData } = createDealParams;

        await this.dataSource.transaction(async (manager) => {
            const deal = manager.create(Deal, {
                ...dealData,
                organizationId: currentUser.organizationId,
                dealCompanies: companyIds?.map(companyId => ({ companyId })),
                dealContacts: contactIds?.map(contactId => ({ contactId })),
            });

            await manager.save(deal);

            await this.activityService.create({
                organizationId: currentUser.organizationId,
                trackableId: deal.id,
                trackableType: ActivityTrackableType.DEAL,
                action: ActivityActionType.CREATE,
                parameters: {},
                ownerId: currentUser.id,
            }, manager);
        });

        return { message: "Deal has been created successfully." };
    }

    async search(params: SearchDealDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { query } = params.filter || {};
        const filter = {
            organizationId: currentUser.organizationId,
            ...(query && { name: ILike(`%${query}%`) })
        }

        const [deals, total] = await this.dealRepository.findAndCount({
            where: filter,
            take: params.take,
            skip: params.skip,
            order: { name: 'ASC' }
        })

        return { deals, total }
    }

    async findOne(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const deal = await this.dealRepository.findOne({
            where: { id, organizationId: currentUser.organizationId },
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
            companies: deal.dealCompanies?.map(dealCompany => ({ ...dealCompany.company })),
            contacts: deal.dealContacts?.map(dealContact => ({
                ...dealContact.contact,
                isPrimary: dealContact.isPrimary,
                buyingRole: dealContact.buyingRole,
            })),
        };
    }

    async findById(id: number): Promise<Deal> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const deal = await this.dealRepository.findOne({
            where: { id, organizationId: currentUser.organizationId }
        });
        if (!deal) throw new NotFoundException('Deal not found.');
        return deal;
    }

    async update(id: number, updateDealParams: UpdateDealDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const deal = await this.findById(id);

        const changes: DealChangeSet = { old: {}, new: {} };
        Object.entries(updateDealParams).forEach(([key, value]) => {
            if (deal[key] !== value) {
                changes.old[key] = deal[key];
                changes.new[key] = value;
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
            Object.assign(deal, updateDealParams);
            await manager.save(deal)
            await this.activityService.create(activity, manager);
        })
        return { message: "Deal has been updated successfully." }
    }

    async findKanban(params: KanbanDealDto) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const { query, stageId, ownerId, createdAt } = params.filter || {};
        const filter = {
            organizationId: currentUser.organizationId,
            ...(query && { name: ILike(`%${query}%`) }),
            ...(stageId && { stageId }),
            ...(ownerId && { ownerId }),
            ...(createdAt?.from && createdAt?.to && {
                createdAt: Between(createdAt.from, createdAt.to)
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
        const dealsWithRelations = deals.map(deal => ({
            ...deal,
            companies: deal.dealCompanies.map(dealCompany => dealCompany.company) || [],
            contacts: deal.dealContacts.map(dealContact => ({
                ...dealContact.contact,
                isPrimary: dealContact.isPrimary,
                buyingRole: dealContact.buyingRole,
            })),
        }));

        return { deals: dealsWithRelations, total };
    }

    async isValidIds(ids: number[]): Promise<boolean> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const count = await this.dealRepository.count({
            where: {
                id: In(ids),
                organizationId: currentUser.organizationId,
            }
        });
        return count === ids.length;
    }

    async findByIds(ids: number[]): Promise<Deal[]> {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const deals = await this.dealRepository.findBy({
            id: In(ids),
            organizationId: currentUser.organizationId
        });
        return deals;
    }
}
