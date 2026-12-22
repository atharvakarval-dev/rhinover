import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, Not, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';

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
  ) {}

  async getStats() {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;

    const [
      totalDeals,
      totalContacts,
      totalCompanies,
      openDeals,
      wonDeals,
      lostDeals,
      pipelineValue,
    ] = await Promise.all([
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
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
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

  async getStaleDeals(query?: any) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const qb = this.dealRepository
      .createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', {
        orgId: currentUser.organizationId,
      })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.updatedAt < :date', { date: thirtyDaysAgo })
      .leftJoinAndSelect('deal.stage', 'stage')
      .leftJoinAndSelect('deal.owner', 'owner')
      .orderBy('deal.updatedAt', 'ASC')
      .take(50);
      
    if (query?.pipelineId) {
      qb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    }
    if (query?.ownerId) {
      qb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
    }

    const deals = await qb.getMany();
    const now = new Date();

    return deals.map((deal) => {
      const daysInactive = Math.floor((now.getTime() - deal.updatedAt.getTime()) / (1000 * 3600 * 24));
      return {
        id: deal.id,
        name: deal.name,
        amount: deal.amount,
        currency: deal.currency,
        stageName: deal.stage?.name ?? null,
        ownerName: deal.owner
          ? `${deal.owner.firstName} ${deal.owner.lastName || ''}`
          : null,
        updatedAt: deal.updatedAt,
        daysInactive,
      };
    });
  }

  async countStaleDealsGlobal(): Promise<number> {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    return this.dealRepository
      .createQueryBuilder('deal')
      .where('deal.deleted_at IS NULL')
      .andWhere('deal.updatedAt < :date', { date: thirtyDaysAgo })
      .getCount();
  }

  private async getOpenDealsCount(orgId: number): Promise<number> {
    const closedStageIds = await this.getClosedStageIds(orgId);
    if (closedStageIds.length === 0) {
      return this.dealRepository.count({ where: { organizationId: orgId } });
    }
    return this.dealRepository.count({
      where: {
        organizationId: orgId,
        stageId: Not(In(closedStageIds)),
      },
    });
  }

  private async getWonDealsCount(orgId: number): Promise<number> {
    const stageIds = await this.getStageIds(orgId, 'Closed Won');
    if (stageIds.length === 0) return 0;
    return this.dealRepository.count({
      where: { organizationId: orgId, stageId: In(stageIds) },
    });
  }

  private async getLostDealsCount(orgId: number): Promise<number> {
    const stageIds = await this.getStageIds(orgId, 'Closed Lost');
    if (stageIds.length === 0) return 0;
    return this.dealRepository.count({
      where: { organizationId: orgId, stageId: In(stageIds) },
    });
  }

  private async getPipelineValue(orgId: number): Promise<number> {
    const closedStageIds = await this.getClosedStageIds(orgId);
    const result = await this.dealRepository
      .createQueryBuilder('deal')
      .select('SUM(deal.amount)', 'total')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere(
        closedStageIds.length > 0
          ? 'deal.stageId NOT IN (:...closedStageIds)'
          : '1 = 1',
        { closedStageIds },
      )
      .getRawOne<{ total: string | number | null }>();
    return Number(result?.total || 0);
  }

  private async getStageIds(orgId: number, name: string): Promise<number[]> {
    const stages = await this.stageRepository
      .createQueryBuilder('stage')
      .innerJoin(
        'stage.pipeline',
        'pipeline',
        'pipeline.organizationId = :organizationId',
        { organizationId: orgId },
      )
      .where('stage.name = :name', { name })
      .select('stage.id', 'id')
      .getRawMany<{ id: number }>();
    return stages.map((stage) => Number(stage.id));
  }

  private async getClosedStageIds(orgId: number): Promise<number[]> {
    return this.getStageIds(orgId, 'Closed Won').then(async (wonIds) => [
      ...wonIds,
      ...(await this.getStageIds(orgId, 'Closed Lost')),
    ]);
  }
}
