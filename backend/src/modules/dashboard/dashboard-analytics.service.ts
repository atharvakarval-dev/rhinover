import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, LessThan, In, Not, IsNull } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from '../deals/entities/deal.entity';
import { Task } from '../tasks/entities/task.entity';
import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { DashboardAnalyticsQueryDto, DateRange } from './dto/dashboard-analytics.query.dto';

@Injectable()
export class DashboardAnalyticsService {
  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Helpers to get date ranges
  private getDateRangeBounds(query: DashboardAnalyticsQueryDto, previous = false) {
    let start = new Date();
    let end = new Date();
    
    // Default to this week if nothing provided
    const range = query.dateRange || DateRange.THIS_WEEK;

    if (range === DateRange.CUSTOM && query.startDate && query.endDate) {
      start = new Date(query.startDate);
      end = new Date(query.endDate);
      end.setHours(23, 59, 59, 999);
      if (previous) {
        const diff = end.getTime() - start.getTime();
        end = new Date(start.getTime() - 1);
        start = new Date(end.getTime() - diff);
      }
      return { start, end };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (range === DateRange.THIS_WEEK) {
      start = new Date(today);
      const day = start.getDay();
      const diff = start.getDate() - day + (day === 0 ? -6 : 1);
      start.setDate(diff);
      
      end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
      
      if (previous) {
        start.setDate(start.getDate() - 7);
        end.setDate(end.getDate() - 7);
      }
    } else if (range === DateRange.THIS_MONTH) {
      start = new Date(today.getFullYear(), today.getMonth(), 1);
      end = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);
      if (previous) {
        start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        end = new Date(today.getFullYear(), today.getMonth(), 0, 23, 59, 59, 999);
      }
    } else if (range === DateRange.THIS_QUARTER) {
      const quarter = Math.floor(today.getMonth() / 3);
      start = new Date(today.getFullYear(), quarter * 3, 1);
      end = new Date(today.getFullYear(), start.getMonth() + 3, 0, 23, 59, 59, 999);
      if (previous) {
        start = new Date(today.getFullYear(), (quarter - 1) * 3, 1);
        end = new Date(today.getFullYear(), start.getMonth() + 3, 0, 23, 59, 59, 999);
      }
    }
    return { start, end };
  }

  private async getClosedStageIds(orgId: number, name: string): Promise<number[]> {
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

  private applyFilters(qb: any, orgId: number, query: DashboardAnalyticsQueryDto, dateField = 'deal.createdAt') {
    qb.andWhere(`deal.organizationId = :orgId`, { orgId })
      .andWhere(`deal.deleted_at IS NULL`);
    
    if (query.pipelineId) {
      qb.andWhere(`deal.pipelineId = :pipelineId`, { pipelineId: query.pipelineId });
    }
    
    if (query.ownerId) {
      qb.andWhere(`deal.ownerId = :ownerId`, { ownerId: query.ownerId });
    }
    
    const { start, end } = this.getDateRangeBounds(query);
    qb.andWhere(`${dateField} BETWEEN :start AND :end`, { start, end });
  }

  // Helper for computing Delta
  private computeDelta(current: number, previous: number) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  }

  async getKpis(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;

    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    const closedStageIds = [...wonStageIds, ...lostStageIds];

    const getMetricsForPeriod = async (isPrevious = false) => {
      const { start, end } = this.getDateRangeBounds(query, isPrevious);

      // Open Deals Count
      const openDealsQb = this.dealRepository.createQueryBuilder('deal');
      openDealsQb.where('deal.organizationId = :orgId', { orgId }).andWhere('deal.deleted_at IS NULL');
      if (closedStageIds.length > 0) openDealsQb.andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds });
      if (query.pipelineId) openDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
      if (query.ownerId) openDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
      openDealsQb.andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
      const openDealsCount = await openDealsQb.getCount();

      // Pipeline Value (Open deals sum)
      const pipelineValueResult = await openDealsQb.select('SUM(deal.amount)', 'total').getRawOne();
      const pipelineValue = Number(pipelineValueResult?.total || 0);

      // Won Deals and Revenue
      const wonDealsQb = this.dealRepository.createQueryBuilder('deal');
      wonDealsQb.where('deal.organizationId = :orgId', { orgId }).andWhere('deal.deleted_at IS NULL');
      if (wonStageIds.length > 0) wonDealsQb.andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds });
      else wonDealsQb.andWhere('1 = 0'); // No won stages = 0 won deals
      if (query.pipelineId) wonDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
      if (query.ownerId) wonDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
      wonDealsQb.andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
      
      const wonDealsCount = await wonDealsQb.getCount();
      const wonRevenueResult = await wonDealsQb.select('SUM(deal.amount)', 'total').getRawOne();
      const wonRevenue = Number(wonRevenueResult?.total || 0);

      // Lost Deals for Win Rate
      const lostDealsQb = this.dealRepository.createQueryBuilder('deal');
      lostDealsQb.where('deal.organizationId = :orgId', { orgId }).andWhere('deal.deleted_at IS NULL');
      if (lostStageIds.length > 0) lostDealsQb.andWhere('deal.stageId IN (:...lostStageIds)', { lostStageIds });
      else lostDealsQb.andWhere('1 = 0');
      if (query.pipelineId) lostDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
      if (query.ownerId) lostDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
      lostDealsQb.andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
      const lostDealsCount = await lostDealsQb.getCount();

      const totalClosed = wonDealsCount + lostDealsCount;
      const winRate = totalClosed > 0 ? (wonDealsCount / totalClosed) * 100 : 0;
      const averageDealSize = wonDealsCount > 0 ? wonRevenue / wonDealsCount : 0;

      // Avg Sales Cycle
      const avgCycleResult = await wonDealsQb.select('AVG(EXTRACT(EPOCH FROM (deal.closeDate - deal.createdAt)) / 86400)', 'avgDays').getRawOne();
      const averageSalesCycleDays = Number(avgCycleResult?.avgDays || 0);

      return { openDealsCount, pipelineValue, wonRevenue, winRate, averageDealSize, averageSalesCycleDays };
    };

    const current = await getMetricsForPeriod(false);
    const previous = await getMetricsForPeriod(true);

    return {
      openDeals: {
        value: current.openDealsCount,
        previousValue: previous.openDealsCount,
        delta: this.computeDelta(current.openDealsCount, previous.openDealsCount),
      },
      pipelineValue: {
        value: current.pipelineValue,
        previousValue: previous.pipelineValue,
        delta: this.computeDelta(current.pipelineValue, previous.pipelineValue),
      },
      wonRevenue: {
        value: current.wonRevenue,
        previousValue: previous.wonRevenue,
        delta: this.computeDelta(current.wonRevenue, previous.wonRevenue),
      },
      winRate: {
        value: current.winRate,
        previousValue: previous.winRate,
        delta: this.computeDelta(current.winRate, previous.winRate),
      },
      averageDealSize: {
        value: current.averageDealSize,
        previousValue: previous.averageDealSize,
        delta: this.computeDelta(current.averageDealSize, previous.averageDealSize),
      },
      averageSalesCycleDays: {
        value: current.averageSalesCycleDays,
        previousValue: previous.averageSalesCycleDays,
        delta: this.computeDelta(current.averageSalesCycleDays, previous.averageSalesCycleDays),
      },
    };
  }

  async getFunnel(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    
    const qb = this.dealRepository.createQueryBuilder('deal')
      .leftJoinAndSelect('deal.stage', 'stage')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL');
      
    if (query.pipelineId) qb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) qb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
    const { start, end } = this.getDateRangeBounds(query);
    qb.andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });

    const rawStats = await qb.select(['stage.id', 'stage.name', 'COUNT(deal.id) AS deal_count', 'SUM(deal.amount) AS total_value'])
      .groupBy('stage.id')
      .addGroupBy('stage.name')
      .getRawMany();

    return {
      stages: rawStats.map(stat => ({
        stageId: stat.stage_id || 0,
        stageName: stat.stage_name || 'No Stage',
        dealCount: Number(stat.deal_count),
        totalValue: Number(stat.total_value || 0),
      }))
    };
  }

  async getTrends(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    
    // We will group by closeDate (by week or month depending on range)
    // For simplicity, group by day for custom/week, month for quarter.
    
    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    
    const { start, end } = this.getDateRangeBounds(query);

    const formatString = query.dateRange === DateRange.THIS_QUARTER ? 'YYYY-MM' : 'YYYY-MM-DD';

    const qb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.closeDate IS NOT NULL')
      .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });

    if (query.pipelineId) qb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) qb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
    if (wonStageIds.length > 0 || lostStageIds.length > 0) {
      qb.andWhere('deal.stageId IN (:...closedStageIds)', { closedStageIds: [...wonStageIds, ...lostStageIds] });
    } else {
       qb.andWhere('1 = 0');
    }

    const records = await qb.select([
      `TO_CHAR(deal.closeDate, '${formatString}') AS date_label`,
      'deal.stageId'
    ]).getRawMany();

    const trendsMap = new Map<string, { won: number; lost: number }>();

    for (const record of records) {
      const label = record.date_label;
      if (!trendsMap.has(label)) trendsMap.set(label, { won: 0, lost: 0 });
      const stats = trendsMap.get(label)!;
      if (wonStageIds.includes(record.stageId)) stats.won++;
      else if (lostStageIds.includes(record.stageId)) stats.lost++;
    }

    return {
      trends: Array.from(trendsMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).map(([dateLabel, stats]) => ({
        dateLabel,
        wonDeals: stats.won,
        lostDeals: stats.lost,
      }))
    };
  }

  async getInsights(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    const { start, end } = this.getDateRangeBounds(query);

    // Leaderboard
    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const leaderboardQb = this.userRepository.createQueryBuilder('user')
      .innerJoin('organization_users', 'ou', 'ou.userId = user.id')
      .where('ou.organizationId = :orgId', { orgId });
    const users = await leaderboardQb.getMany();

    const leaderboard: Array<{
      userId: number;
      firstName: string;
      lastName: string;
      wonDeals: number;
      wonRevenue: number;
      tasksCompleted: number;
    }> = [];
    for (const user of users) {
      const dealsQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.ownerId = :userId', { userId: user.id })
        .andWhere('deal.deleted_at IS NULL')
        .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
      if (wonStageIds.length > 0) dealsQb.andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds });
      else dealsQb.andWhere('1 = 0');
      
      const wonDealsRes = await dealsQb.select(['COUNT(deal.id) as count', 'SUM(deal.amount) as revenue']).getRawOne();
      
      const tasksQb = this.taskRepository.createQueryBuilder('task')
        .where('task.organizationId = :orgId', { orgId })
        .andWhere('task.ownerId = :userId', { userId: user.id })
        .andWhere('task.status = :status', { status: 'Completed' })
        .andWhere('task.updatedAt BETWEEN :start AND :end', { start, end });
      const tasksCompleted = await tasksQb.getCount();

      leaderboard.push({
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        wonDeals: Number(wonDealsRes?.count || 0),
        wonRevenue: Number(wonDealsRes?.revenue || 0),
        tasksCompleted,
      });
    }

    leaderboard.sort((a, b) => b.wonRevenue - a.wonRevenue); // Sort by revenue

    // Top Companies
    const closedStageIds = [...wonStageIds, ...await this.getClosedStageIds(orgId, 'Closed Lost')];
    const compQb = this.dealRepository.createQueryBuilder('deal')
      .innerJoin('deal.dealCompanies', 'dc')
      .innerJoin('dc.company', 'company')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
    if (closedStageIds.length > 0) compQb.andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds });

    const topCompaniesRaw = await compQb
      .select(['company.id', 'company.name', 'SUM(deal.amount) as total_amount'])
      .groupBy('company.id')
      .addGroupBy('company.name')
      .orderBy('total_amount', 'DESC')
      .limit(5)
      .getRawMany();

    const topCompanies = topCompaniesRaw.map(c => ({
      companyId: c.company_id,
      companyName: c.company_name,
      openPipelineValue: Number(c.total_amount || 0)
    }));

    return {
      leaderboard,
      topCompanies,
      newRecordsTrend: [] // Optional if too complex
    };
  }
}
