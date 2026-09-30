import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, ILike, In, Not, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { Auth } from '../../common/enums/auth.enum';

@Injectable()
export class DashboardService {
    constructor(
        private readonly cls: ClsService,
        @InjectRepository(Deal)
        private readonly dealRepository: Repository<Deal>,
        @InjectRepository(Contact)
        private readonly contactRepository: Repository<Contact>,
        @InjectRepository(Company)
        private readonly companyRepository: Repository<Company>,
        @InjectRepository(Stage)
        private readonly stageRepository: Repository<Stage>,
        private readonly dataSource: DataSource,
    ) { }

    async getStats() {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const orgId = currentUser.organizationId;

        const [totalDeals, totalContacts, totalCompanies, openDeals, wonDeals, lostDeals, pipelineValue] = await Promise.all([
            this.dealRepository.count({ where: { organizationId: orgId } }),
            this.contactRepository.count({ where: { organizationId: orgId } }),
            this.companyRepository.count({ where: { organizationId: orgId } }),
            this.getOpenDealsCount(orgId),
            this.getWonDealsCount(orgId),
            this.getLostDealsCount(orgId),
            this.getPipelineValue(orgId),
        ]);

        return {
            totalDeals,
            totalContacts,
            totalCompanies,
            openDeals,
            wonDeals,
            lostDeals,
            pipelineValue,
        };
    }

    async getNurtureContacts() {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const contacts = await this.contactRepository.find({
            where: {
                organizationId: currentUser.organizationId,
                contactStatus: 'Nurture',
            },
            order: { createdAt: 'DESC' },
            take: 50,
        });
        return contacts;
    }

    async getStaleDeals() {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const deals = await this.dealRepository
            .createQueryBuilder('deal')
            .where('deal.organizationId = :orgId', { orgId: currentUser.organizationId })
            .andWhere('deal.updatedAt < :date', { date: thirtyDaysAgo })
            .leftJoinAndSelect('deal.stage', 'stage')
            .leftJoinAndSelect('deal.owner', 'owner')
            .orderBy('deal.updatedAt', 'ASC')
            .take(50)
            .getMany();

        return deals.map(deal => ({
            id: deal.id,
            name: deal.name,
            amount: deal.amount,
            currency: deal.currency,
            stageName: deal.stage?.name ?? null,
            ownerName: deal.owner ? `${deal.owner.firstName} ${deal.owner.lastName || ''}` : null,
            updatedAt: deal.updatedAt,
        }));
    }

    private async getOpenDealsCount(orgId: number): Promise<number> {
        const closedStageNames = ['Closed Won', 'Closed Lost'];
        const stages = await this.stageRepository.find({
            where: { name: In(closedStageNames) },
        });
        const closedStageIds = stages.map(s => s.id);
        return this.dealRepository.count({
            where: {
                organizationId: orgId,
                stageId: Not(In(closedStageIds)),
            },
        });
    }

    private async getWonDealsCount(orgId: number): Promise<number> {
        const stage = await this.stageRepository.findOne({ where: { name: 'Closed Won' } });
        if (!stage) return 0;
        return this.dealRepository.count({
            where: { organizationId: orgId, stageId: stage.id },
        });
    }

    private async getLostDealsCount(orgId: number): Promise<number> {
        const stage = await this.stageRepository.findOne({ where: { name: 'Closed Lost' } });
        if (!stage) return 0;
        return this.dealRepository.count({
            where: { organizationId: orgId, stageId: stage.id },
        });
    }

    private async getPipelineValue(orgId: number): Promise<number> {
        const closedStageNames = ['Closed Won', 'Closed Lost'];
        const stages = await this.stageRepository.find({
            where: { name: In(closedStageNames) },
        });
        const closedStageIds = stages.map(s => s.id);
        const result = await this.dealRepository
            .createQueryBuilder('deal')
            .select('SUM(deal.amount)', 'total')
            .where('deal.organizationId = :orgId', { orgId })
            .andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds })
            .getRawOne();
        return Number(result?.total || 0);
    }
}
