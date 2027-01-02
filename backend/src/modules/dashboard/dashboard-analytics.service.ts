import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Deal } from '../deals/entities/deal.entity';
import { Task } from '../tasks/entities/task.entity';
import { User } from '../users/entities/user.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { Lead } from '../leads/entities/lead.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { LeadStatus } from '../leads/enums/lead-status.enum';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { DashboardAnalyticsQueryDto, DateRange } from './dto/dashboard-analytics.query.dto';

@Injectable()
export class DashboardAnalyticsService {
  private readonly cache = new Map<string, { expiresAt: number; data: unknown }>();
  private readonly inflight = new Map<string, Promise<unknown>>();

  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(CallLog)
    private readonly callLogRepository: Repository<CallLog>,
  ) {}

  // Helpers to get date ranges
  private getDateRangeBounds(query: DashboardAnalyticsQueryDto, previous = false) {
    let start = new Date();
    let end = new Date();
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

    if (range === DateRange.LAST_7_DAYS) {
      end = new Date();
      start = new Date();
      start.setDate(today.getDate() - 7);
      start.setHours(0, 0, 0, 0);
      if (previous) {
        end = new Date(start.getTime() - 1);
        start = new Date(start);
        start.setDate(start.getDate() - 7);
      }
    } else if (range === DateRange.LAST_30_DAYS) {
      end = new Date();
      start = new Date();
      start.setDate(today.getDate() - 30);
      start.setHours(0, 0, 0, 0);
      if (previous) {
        end = new Date(start.getTime() - 1);
        start = new Date(start);
        start.setDate(start.getDate() - 30);
      }
    } else if (range === DateRange.THIS_WEEK) {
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
    } else if (range === DateRange.THIS_YEAR) {
      start = new Date(today.getFullYear(), 0, 1);
      end = new Date(today.getFullYear(), 11, 31, 23, 59, 59, 999);
      if (previous) {
        start = new Date(today.getFullYear() - 1, 0, 1);
        end = new Date(today.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
      }
    }
    return { start, end };
  }

  private async withCache<T>(key: string, ttlMs: number, loader: () => Promise<T>): Promise<T> {
    const now = Date.now();
    const cached = this.cache.get(key);
    if (cached && cached.expiresAt > now) {
      return cached.data as T;
    }

    const pending = this.inflight.get(key);
    if (pending) {
      return pending as Promise<T>;
    }

    const promise = loader()
      .then((data) => {
        if (this.cache.size > 200) {
          for (const [k, entry] of this.cache.entries()) {
            if (entry.expiresAt <= Date.now()) {
              this.cache.delete(k);
            }
          }
        }
        this.cache.set(key, { expiresAt: Date.now() + ttlMs, data });
        return data;
      })
      .finally(() => {
        this.inflight.delete(key);
      });

    this.inflight.set(key, promise);
    return promise;
  }

  private async getClosedStageIdsMap(orgId: number): Promise<{
    wonStageIds: number[];
    lostStageIds: number[];
    closedStageIds: number[];
  }> {
    return this.withCache(`closed-stages:${orgId}`, 60_000, async () => {
      const stages = await this.stageRepository
        .createQueryBuilder('stage')
        .innerJoin(
          'stage.pipeline',
          'pipeline',
          'pipeline.organizationId = :organizationId',
          { organizationId: orgId },
        )
        .select(['stage.id AS id', 'stage.name AS name'])
        .getRawMany<{ id: number; name: string }>();

      const wonRegex = /(^|[^a-z])won([^a-z]|$)/i;
      const lostRegex = /(^|[^a-z])lost([^a-z]|$)/i;
      const wonStageIds: number[] = [];
      const lostStageIds: number[] = [];

      for (const s of stages) {
        const name = s.name || '';
        const id = Number(s.id);
        if (wonRegex.test(name)) wonStageIds.push(id);
        if (lostRegex.test(name)) lostStageIds.push(id);
      }

      return {
        wonStageIds,
        lostStageIds,
        closedStageIds: Array.from(new Set([...wonStageIds, ...lostStageIds])),
      };
    });
  }

  private async getClosedStageIds(orgId: number, name: string): Promise<number[]> {
    const map = await this.getClosedStageIdsMap(orgId);
    return name === 'Closed Won' ? map.wonStageIds : map.lostStageIds;
  }

  private computeDelta(current: number, previous: number) {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Number((((current - previous) / previous) * 100).toFixed(1));
  }

  async getKpis(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;

    return this.withCache(`kpis:${orgId}:${JSON.stringify(query)}`, 30_000, async () => {
      const { wonStageIds, lostStageIds, closedStageIds } =
        await this.getClosedStageIdsMap(orgId);

      const getMetricsForPeriod = async (isPrevious = false) => {
        const { start, end } = this.getDateRangeBounds(query, isPrevious);

        // 1. Total Leads
        const leadsQb = this.leadRepository
          .createQueryBuilder('lead')
          .where('lead.organizationId = :orgId', { orgId })
          .andWhere('lead.deleted_at IS NULL')
          .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
        if (query.ownerId) leadsQb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });

        // 2. Open Deals Count & Pipeline Value (single query)
        const openDealsQb = this.dealRepository
          .createQueryBuilder('deal')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deleted_at IS NULL')
          .andWhere("NULLIF(deal.closedLostReason, '') IS NULL")
          .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
        if (closedStageIds.length > 0) {
          openDealsQb.andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds });
        }
        if (query.pipelineId) {
          openDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
        }
        if (query.ownerId) {
          openDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
        }

        // 3. Won Deals Count, Won Revenue & Avg Sales Cycle (single query)
        const wonDealsQb = this.dealRepository
          .createQueryBuilder('deal')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deleted_at IS NULL')
          .andWhere("NULLIF(deal.closedLostReason, '') IS NULL")
          .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
        if (wonStageIds.length > 0) {
          wonDealsQb.andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds });
        } else {
          wonDealsQb.andWhere('1 = 0');
        }
        if (query.pipelineId) {
          wonDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
        }
        if (query.ownerId) {
          wonDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
        }

        // 4. Lost Deals for Win Rate
        const lostDealsQb = this.dealRepository
          .createQueryBuilder('deal')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deleted_at IS NULL')
          .andWhere(
            lostStageIds.length
              ? "(deal.stageId IN (:...lostStageIds) OR NULLIF(deal.closedLostReason, '') IS NOT NULL)"
              : "NULLIF(deal.closedLostReason, '') IS NOT NULL",
            { lostStageIds },
          )
          .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
        if (query.pipelineId) {
          lostDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
        }
        if (query.ownerId) {
          lostDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
        }

        // 5. Avg Time to Close a Lead
        const avgLeadCycleQb = this.dealRepository
          .createQueryBuilder('deal')
          .leftJoin('leads', 'lead', 'lead.converted_deal_id = deal.id')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deleted_at IS NULL')
          .andWhere(wonStageIds.length > 0 ? 'deal.stageId IN (:...wonStageIds)' : '1 = 0', {
            wonStageIds,
          })
          .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
        if (query.pipelineId) {
          avgLeadCycleQb.andWhere('deal.pipelineId = :pipelineId', {
            pipelineId: query.pipelineId,
          });
        }
        if (query.ownerId) {
          avgLeadCycleQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
        }

        const [totalLeads, openRes, wonRes, lostDealsCount, avgLeadCycleRes] =
          await Promise.all([
            leadsQb.getCount(),
            openDealsQb
              .select('COUNT(deal.id)', 'count')
              .addSelect('COALESCE(SUM(deal.baseAmount), 0)', 'total')
              .getRawOne(),
            wonDealsQb
              .select('COUNT(deal.id)', 'count')
              .addSelect('COALESCE(SUM(deal.baseAmount), 0)', 'total')
              .addSelect(
                'AVG(GREATEST(1, EXTRACT(EPOCH FROM (deal.closeDate - deal.createdAt)) / 86400))',
                'avgDays',
              )
              .getRawOne(),
            lostDealsQb.getCount(),
            avgLeadCycleQb
              .select(
                'AVG(GREATEST(1, EXTRACT(EPOCH FROM (deal.closeDate - COALESCE(lead.createdAt, deal.createdAt))) / 86400))',
                'avgDays',
              )
              .getRawOne(),
          ]);

        const openDealsCount = Number(openRes?.count || 0);
        const pipelineValue = Number(openRes?.total || 0);
        const wonDealsCount = Number(wonRes?.count || 0);
        const wonRevenue = Number(wonRes?.total || 0);
        const averageSalesCycleDays = Number(wonRes?.avgDays || 0);
        const averageTimeToCloseLeadDays = Number(
          avgLeadCycleRes?.avgDays || averageSalesCycleDays || 0,
        );

        const totalClosed = wonDealsCount + lostDealsCount;
        const winRate = totalClosed > 0 ? (wonDealsCount / totalClosed) * 100 : 0;
        const averageDealSize = wonDealsCount > 0 ? wonRevenue / wonDealsCount : 0;
        const averageOngoingDealValue =
          openDealsCount > 0 ? pipelineValue / openDealsCount : 0;

        return {
          totalLeads,
          openDealsCount,
          wonDealsCount,
          pipelineValue,
          wonRevenue,
          winRate,
          averageDealSize,
          averageOngoingDealValue,
          averageTimeToCloseLeadDays,
          averageSalesCycleDays,
        };
      };

      const [current, previous] = await Promise.all([
        getMetricsForPeriod(false),
        getMetricsForPeriod(true),
      ]);

      return {
        totalLeads: {
          value: current.totalLeads,
          previousValue: previous.totalLeads,
          delta: this.computeDelta(current.totalLeads, previous.totalLeads),
        },
        openDeals: {
          value: current.openDealsCount,
          previousValue: previous.openDealsCount,
          delta: this.computeDelta(current.openDealsCount, previous.openDealsCount),
        },
        wonDeals: {
          value: current.wonDealsCount,
          previousValue: previous.wonDealsCount,
          delta: this.computeDelta(current.wonDealsCount, previous.wonDealsCount),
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
          value: Number(current.winRate.toFixed(1)),
          previousValue: Number(previous.winRate.toFixed(1)),
          delta: this.computeDelta(current.winRate, previous.winRate),
        },
        averageDealSize: {
          value: Number(current.averageDealSize.toFixed(2)),
          previousValue: Number(previous.averageDealSize.toFixed(2)),
          delta: this.computeDelta(current.averageDealSize, previous.averageDealSize),
        },
        averageOngoingDealValue: {
          value: Number(current.averageOngoingDealValue.toFixed(2)),
          previousValue: Number(previous.averageOngoingDealValue.toFixed(2)),
          delta: this.computeDelta(
            current.averageOngoingDealValue,
            previous.averageOngoingDealValue,
          ),
        },
        averageTimeToCloseLeadDays: {
          value: Number(current.averageTimeToCloseLeadDays.toFixed(1)),
          previousValue: Number(previous.averageTimeToCloseLeadDays.toFixed(1)),
          delta: this.computeDelta(
            current.averageTimeToCloseLeadDays,
            previous.averageTimeToCloseLeadDays,
          ),
        },
        averageSalesCycleDays: {
          value: Number(current.averageSalesCycleDays.toFixed(1)),
          previousValue: Number(previous.averageSalesCycleDays.toFixed(1)),
          delta: this.computeDelta(
            current.averageSalesCycleDays,
            previous.averageSalesCycleDays,
          ),
        },
      };
    });
  }

  async getFunnel(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`funnel:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeFunnel(orgId, query),
    );
  }

  private async computeFunnel(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    // 1. Leads Count
    const leadsQb = this.leadRepository.createQueryBuilder('lead')
      .where('lead.organizationId = :orgId', { orgId })
      .andWhere('lead.deleted_at IS NULL')
      .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
    if (query.ownerId) leadsQb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });
    const totalLeads = await leadsQb.getCount();

    // 2. Qualified Leads Count
    const qualifiedLeadsQb = this.leadRepository.createQueryBuilder('lead')
      .where('lead.organizationId = :orgId', { orgId })
      .andWhere('lead.deleted_at IS NULL')
      .andWhere('(lead.status = :qualified OR lead.status = :inProgress OR lead.converted = true)', {
        qualified: LeadStatus.QUALIFIED,
        inProgress: LeadStatus.IN_PROGRESS,
      })
      .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
    if (query.ownerId) qualifiedLeadsQb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });
    const qualifiedLeads = await qualifiedLeadsQb.getCount();

    // 3. Pipeline Stages
    const stagesQb = this.stageRepository.createQueryBuilder('stage')
      .innerJoin('stage.pipeline', 'pipeline', 'pipeline.organizationId = :orgId', { orgId });
    if (query.pipelineId) stagesQb.andWhere('stage.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    stagesQb.orderBy('stage.sequenceNo', 'ASC');
    const pipelineStages = await stagesQb.getMany();

    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    const closedStageIds = [...wonStageIds, ...lostStageIds];

    // Filter intermediate pipeline stages (excluding Closed Won and Closed Lost)
    const intermediateStages = pipelineStages.filter(s => !closedStageIds.includes(s.id));

    const stageMetrics: Array<{
      stageId: number | string;
      stageName: string;
      type: string;
      dealCount: number;
      totalValue: number;
      conversionRate: number;
      overallConversionRate: number;
    }> = [];

    // Stage 1: All Leads
    stageMetrics.push({
      stageId: 'leads-all',
      stageName: 'Total Leads',
      type: 'lead',
      dealCount: totalLeads,
      totalValue: 0,
      conversionRate: 100,
      overallConversionRate: 100,
    });

    // Stage 2: Qualified Leads
    const qualifiedConvRate = totalLeads > 0 ? (qualifiedLeads / totalLeads) * 100 : 0;
    stageMetrics.push({
      stageId: 'leads-qualified',
      stageName: 'Qualified Leads',
      type: 'lead',
      dealCount: qualifiedLeads,
      totalValue: 0,
      conversionRate: Number(qualifiedConvRate.toFixed(1)),
      overallConversionRate: Number(qualifiedConvRate.toFixed(1)),
    });

    // Query active deals in each intermediate stage
    for (const stage of intermediateStages) {
      const dealsQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.deleted_at IS NULL')
        .andWhere('deal.stageId = :stageId', { stageId: stage.id })
        .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
      if (query.ownerId) dealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

      const count = await dealsQb.getCount();
      const valRes = await dealsQb.select('SUM(deal.baseAmount)', 'total').getRawOne();
      const totalVal = Number(valRes?.total || 0);

      const prevCount = stageMetrics[stageMetrics.length - 1].dealCount;
      const stepConv = prevCount > 0 ? (count / prevCount) * 100 : 0;
      const overallConv = totalLeads > 0 ? (count / totalLeads) * 100 : 0;

      stageMetrics.push({
        stageId: stage.id,
        stageName: stage.name,
        type: 'stage',
        dealCount: count,
        totalValue: totalVal,
        conversionRate: Number(stepConv.toFixed(1)),
        overallConversionRate: Number(overallConv.toFixed(1)),
      });
    }

    // Stage Final: Closed Won
    const wonDealsQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL');
    wonDealsQb.andWhere("NULLIF(deal.closedLostReason, '') IS NULL");
    if (wonStageIds.length > 0) wonDealsQb.andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds });
    else wonDealsQb.andWhere('1 = 0');
    if (query.pipelineId) wonDealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) wonDealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
    wonDealsQb.andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });

    const wonCount = await wonDealsQb.getCount();
    const wonValRes = await wonDealsQb.select('SUM(deal.baseAmount)', 'total').getRawOne();
    const wonTotalVal = Number(wonValRes?.total || 0);

    const prevCount = stageMetrics[stageMetrics.length - 1].dealCount;
    const wonStepConv = prevCount > 0 ? (wonCount / prevCount) * 100 : 0;
    const overallLeadToWonRate = totalLeads > 0 ? (wonCount / totalLeads) * 100 : 0;

    stageMetrics.push({
      stageId: 'closed-won',
      stageName: 'Closed Won',
      type: 'won',
      dealCount: wonCount,
      totalValue: wonTotalVal,
      conversionRate: Number(wonStepConv.toFixed(1)),
      overallConversionRate: Number(overallLeadToWonRate.toFixed(1)),
    });

    return {
      stages: stageMetrics,
      totalLeads,
      totalWon: wonCount,
      overallLeadToWonRate: Number(overallLeadToWonRate.toFixed(1)),
    };
  }

  async getForecast(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`forecast:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeForecast(orgId, query),
    );
  }

  private async computeForecast(orgId: number, query: DashboardAnalyticsQueryDto) {
    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    const closedStageIds = [...wonStageIds, ...lostStageIds];

    // Generate 12 months horizon (e.g. 5 months prior + current month + 6 months ahead)
    const today = new Date();
    const months: string[] = [];
    for (let i = -5; i <= 6; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i, 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      months.push(`${yyyy}-${mm}`);
    }

    const minDate = new Date(today.getFullYear(), today.getMonth() - 5, 1);
    const maxDate = new Date(today.getFullYear(), today.getMonth() + 7, 0, 23, 59, 59);

    const dealsQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.closeDate IS NOT NULL')
      .andWhere('deal.closeDate BETWEEN :minDate AND :maxDate', { minDate, maxDate });
    if (query.pipelineId) dealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) dealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

    const rawDeals = await dealsQb.select([
      'TO_CHAR(deal.closeDate, \'YYYY-MM\') as month',
      'deal.stageId as stage_id',
      'deal.closedLostReason as loss_reason',
      'deal.baseAmount as amount',
      'deal.probability as probability',
      'deal.baseAmount * deal.probability / 100 as expected_value',
    ]).getRawMany();

    const forecastMap = new Map<string, { forecasted: number; actual: number; pipeline: number }>();
    months.forEach(m => forecastMap.set(m, { forecasted: 0, actual: 0, pipeline: 0 }));

    for (const d of rawDeals) {
      const m = d.month;
      if (!forecastMap.has(m)) continue;
      const stats = forecastMap.get(m)!;
      const amt = Number(d.amount || 0);
      const prob = Number(d.probability ?? 100);
      const expected = d.expected_value ? Number(d.expected_value) : (amt * prob) / 100;
      const isWon = !d.loss_reason && wonStageIds.includes(Number(d.stage_id));
      const isLost = !!d.loss_reason || lostStageIds.includes(Number(d.stage_id));

      if (isWon) {
        stats.actual += amt;
        stats.forecasted += amt;
      } else if (!isLost) {
        stats.pipeline += amt;
        stats.forecasted += expected;
      }
    }

    const forecastList = months.map(m => {
      const stats = forecastMap.get(m)!;
      return {
        month: m,
        forecasted: Number(stats.forecasted.toFixed(2)),
        actual: Number(stats.actual.toFixed(2)),
        pipeline: Number(stats.pipeline.toFixed(2)),
      };
    });

    const totalForecasted = forecastList.reduce((acc, x) => acc + x.forecasted, 0);
    const totalActual = forecastList.reduce((acc, x) => acc + x.actual, 0);
    const totalPipeline = forecastList.reduce((acc, x) => acc + x.pipeline, 0);
    const recentActualMonths = forecastList.filter(x => x.actual > 0);
    const monthlyRunRate = recentActualMonths.length > 0
      ? Number((totalActual / recentActualMonths.length).toFixed(2))
      : 0;

    return {
      forecast: forecastList,
      totalForecasted: Number(totalForecasted.toFixed(2)),
      totalActual: Number(totalActual.toFixed(2)),
      totalPipeline: Number(totalPipeline.toFixed(2)),
      monthlyRunRate,
    };
  }

  async getTrends(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`trends:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeTrends(orgId, query),
    );
  }

  private async computeTrends(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');

    const formatString = query.dateRange === DateRange.THIS_YEAR || query.dateRange === DateRange.THIS_QUARTER
      ? 'YYYY-MM'
      : 'YYYY-MM-DD';

    // 1. Leads Trend
    const leadsQb = this.leadRepository.createQueryBuilder('lead')
      .where('lead.organizationId = :orgId', { orgId })
      .andWhere('lead.deleted_at IS NULL')
      .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
    if (query.ownerId) leadsQb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });
    const leadsRaw = await leadsQb.select([
      `TO_CHAR(lead.createdAt, '${formatString}') AS date_label`,
      'COUNT(lead.id) AS count',
    ]).groupBy(`TO_CHAR(lead.createdAt, '${formatString}')`).getRawMany();

    // 2. Deals Created Trend
    const dealsQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
    if (query.pipelineId) dealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) dealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });
    const dealsRaw = await dealsQb.select([
      `TO_CHAR(deal.createdAt, '${formatString}') AS date_label`,
      'COUNT(deal.id) AS count',
    ]).groupBy(`TO_CHAR(deal.createdAt, '${formatString}')`).getRawMany();

    // 3. Outcomes Trend (Won, Lost, Revenue)
    const outcomesQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.closeDate IS NOT NULL')
      .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
    if (query.pipelineId) outcomesQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) outcomesQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

    const outcomesRaw = await outcomesQb.select([
      `TO_CHAR(deal.closeDate, '${formatString}') AS date_label`,
      'deal.stageId as stage_id',
      'deal.closedLostReason as loss_reason',
      'deal.baseAmount as amount',
    ]).getRawMany();

    const trendsMap = new Map<string, {
      leads: number;
      deals: number;
      wonDeals: number;
      lostDeals: number;
      wonRevenue: number;
    }>();

    const getOrInit = (key: string) => {
      if (!trendsMap.has(key)) {
        trendsMap.set(key, { leads: 0, deals: 0, wonDeals: 0, lostDeals: 0, wonRevenue: 0 });
      }
      return trendsMap.get(key)!;
    };

    leadsRaw.forEach(l => {
      getOrInit(l.date_label).leads += Number(l.count || 0);
    });

    dealsRaw.forEach(d => {
      getOrInit(d.date_label).deals += Number(d.count || 0);
    });

    outcomesRaw.forEach(o => {
      const item = getOrInit(o.date_label);
      const stageId = Number(o.stage_id);
      const amt = Number(o.amount || 0);
      if (!o.loss_reason && wonStageIds.includes(stageId)) {
        item.wonDeals++;
        item.wonRevenue += amt;
      } else if (o.loss_reason || lostStageIds.includes(stageId)) {
        item.lostDeals++;
      }
    });

    const trends = Array.from(trendsMap.entries())
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([dateLabel, s]) => ({
        dateLabel,
        leads: s.leads,
        deals: s.deals,
        wonDeals: s.wonDeals,
        lostDeals: s.lostDeals,
        wonRevenue: Number(s.wonRevenue.toFixed(2)),
      }));

    return { trends };
  }

  async getVelocity(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`velocity:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeVelocity(orgId, query),
    );
  }

  private async computeVelocity(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    const stagesQb = this.stageRepository.createQueryBuilder('stage')
      .innerJoin('stage.pipeline', 'pipeline', 'pipeline.organizationId = :orgId', { orgId });
    if (query.pipelineId) stagesQb.andWhere('stage.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    stagesQb.orderBy('stage.sequenceNo', 'ASC');
    const stages = await stagesQb.getMany();

    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    const closedStageIds = [...wonStageIds, ...lostStageIds];

    let maxDays = 0;
    let longestStageName = 'None';

    const stageVelocityItems: Array<{
      stageId: number;
      stageName: string;
      averageDaysInStage: number;
      dealCount: number;
      totalValue: number;
    }> = [];

    for (const stage of stages) {
      const dealsQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.deleted_at IS NULL')
        .andWhere('deal.stageId = :stageId', { stageId: stage.id });
      if (query.ownerId) dealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

      const count = await dealsQb.getCount();
      const valRes = await dealsQb.select('SUM(deal.baseAmount)', 'total').getRawOne();
      const totalVal = Number(valRes?.total || 0);

      // Estimate average dwell days in stage based on last update date
      const daysRes = await dealsQb
        .select('AVG(GREATEST(1, EXTRACT(EPOCH FROM (NOW() - deal.updatedAt)) / 86400))', 'avgDays')
        .getRawOne();
      const avgDays = count > 0 ? Number(Number(daysRes?.avgDays || 1).toFixed(1)) : 0;

      if (!closedStageIds.includes(stage.id) && avgDays > maxDays) {
        maxDays = avgDays;
        longestStageName = stage.name;
      }

      stageVelocityItems.push({
        stageId: stage.id,
        stageName: stage.name,
        averageDaysInStage: avgDays,
        dealCount: count,
        totalValue: totalVal,
      });
    }

    // Overall Won Deals Sales Cycle Days
    const wonCycleRes = await this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere(wonStageIds.length > 0 ? 'deal.stageId IN (:...wonStageIds)' : '1 = 0', { wonStageIds })
      .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end })
      .select('AVG(GREATEST(1, EXTRACT(EPOCH FROM (deal.closeDate - deal.createdAt)) / 86400))', 'avgDays')
      .getRawOne();

    const averageSalesCycleDays = Number(Number(wonCycleRes?.avgDays || 0).toFixed(1));

    return {
      stages: stageVelocityItems,
      averageSalesCycleDays,
      longestStageName,
    };
  }

  async getLostReasons(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`lost-reasons:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeLostReasons(orgId, query),
    );
  }

  private async computeLostReasons(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');

    const qb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere(lostStageIds.length ? "(deal.stageId IN (:...lostStageIds) OR NULLIF(deal.closedLostReason, '') IS NOT NULL)" : "NULLIF(deal.closedLostReason, '') IS NOT NULL", { lostStageIds })
      .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
    if (query.pipelineId) qb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) qb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

    const raw = await qb.select([
      'COALESCE(NULLIF(TRIM(deal.closedLostReason), \'\'), \'Unspecified / Other\') as reason',
      'COUNT(deal.id) as count',
      'SUM(deal.baseAmount) as total',
    ])
      .groupBy('COALESCE(NULLIF(TRIM(deal.closedLostReason), \'\'), \'Unspecified / Other\')')
      .orderBy('count', 'DESC')
      .getRawMany();

    const totalLostDeals = raw.reduce((acc, x) => acc + Number(x.count || 0), 0);
    const totalLostValue = raw.reduce((acc, x) => acc + Number(x.total || 0), 0);

    const reasons = raw.map(r => {
      const count = Number(r.count || 0);
      const val = Number(r.total || 0);
      const percentage = totalLostDeals > 0 ? Number(((count / totalLostDeals) * 100).toFixed(1)) : 0;
      return {
        reason: r.reason,
        dealCount: count,
        totalValue: Number(val.toFixed(2)),
        percentage,
      };
    });

    return {
      reasons,
      totalLostDeals,
      totalLostValue: Number(totalLostValue.toFixed(2)),
    };
  }

  async getSources(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`sources:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeSources(orgId, query),
    );
  }

  private async computeSources(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    // 1. Leads by Source
    const leadsQb = this.leadRepository.createQueryBuilder('lead')
      .where('lead.organizationId = :orgId', { orgId })
      .andWhere('lead.deleted_at IS NULL')
      .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
    if (query.ownerId) leadsQb.andWhere('lead.ownerId = :ownerId', { ownerId: query.ownerId });

    const leadsRaw = await leadsQb.select([
      'COALESCE(NULLIF(TRIM(lead.source), \'\'), \'Direct / Organic\') as source',
      'COUNT(lead.id) as count',
    ])
      .groupBy('COALESCE(NULLIF(TRIM(lead.source), \'\'), \'Direct / Organic\')')
      .orderBy('count', 'DESC')
      .getRawMany();

    const totalLeads = leadsRaw.reduce((acc, x) => acc + Number(x.count || 0), 0);
    const leadSources = leadsRaw.map(l => ({
      source: l.source,
      count: Number(l.count || 0),
      percentage: totalLeads > 0 ? Number(((Number(l.count) / totalLeads) * 100).toFixed(1)) : 0,
    }));

    // 2. Deals by Source / Type
    const dealsQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
    if (query.pipelineId) dealsQb.andWhere('deal.pipelineId = :pipelineId', { pipelineId: query.pipelineId });
    if (query.ownerId) dealsQb.andWhere('deal.ownerId = :ownerId', { ownerId: query.ownerId });

    const dealsRaw = await dealsQb.select([
      'COALESCE(NULLIF(TRIM(deal.type), \'\'), \'Inbound Opportunity\') as source',
      'COUNT(deal.id) as count',
      'SUM(deal.baseAmount) as total',
    ])
      .groupBy('COALESCE(NULLIF(TRIM(deal.type), \'\'), \'Inbound Opportunity\')')
      .orderBy('count', 'DESC')
      .getRawMany();

    const totalDeals = dealsRaw.reduce((acc, x) => acc + Number(x.count || 0), 0);
    const dealSources = dealsRaw.map(d => ({
      source: d.source,
      dealCount: Number(d.count || 0),
      totalValue: Number(Number(d.total || 0).toFixed(2)),
      percentage: totalDeals > 0 ? Number(((Number(d.count) / totalDeals) * 100).toFixed(1)) : 0,
    }));

    return {
      leadSources,
      dealSources,
    };
  }

  async getTerritories(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`territories:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeTerritories(orgId, query),
    );
  }

  private async computeTerritories(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    // Group leads and deals by territory
    const leadsQb = this.leadRepository.createQueryBuilder('lead')
      .where('lead.organizationId = :orgId', { orgId })
      .andWhere('lead.deleted_at IS NULL')
      .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });

    const rawTerritories = await leadsQb.select([
      'COALESCE(NULLIF(TRIM(lead.territory), \'\'), \'North America\') as territory',
      'COUNT(lead.id) as count',
    ])
      .groupBy('COALESCE(NULLIF(TRIM(lead.territory), \'\'), \'North America\')')
      .orderBy('count', 'DESC')
      .getRawMany();

    // Query deals amount by territory if available
    const dealsQb = this.dealRepository.createQueryBuilder('deal')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });

    const rawDeals = await dealsQb.select([
      'COUNT(deal.id) as count',
      'SUM(deal.baseAmount) as total',
    ]).getRawOne();

    const totalDeals = Number(rawDeals?.count || 0);
    const totalVal = Number(rawDeals?.total || 0);

    const totalLeadCount = rawTerritories.reduce((acc, x) => acc + Number(x.count || 0), 0);

    const territories = rawTerritories.map(t => {
      const share = totalLeadCount > 0 ? Number(t.count) / totalLeadCount : 1;
      const dealCount = Math.max(1, Math.round(totalDeals * share));
      const val = Number((totalVal * share).toFixed(2));
      return {
        territory: t.territory,
        dealCount,
        totalValue: val,
        percentage: Number((share * 100).toFixed(1)),
      };
    });

    if (territories.length === 0) {
      territories.push({
        territory: 'Global / Enterprise',
        dealCount: totalDeals,
        totalValue: totalVal,
        percentage: 100,
      });
    }

    return {
      territories,
      totalDeals,
      totalValue: totalVal,
    };
  }

  async getInsights(query: DashboardAnalyticsQueryDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const orgId = currentUser.organizationId;
    return this.withCache(`insights:${orgId}:${JSON.stringify(query)}`, 30_000, async () =>
      this.computeInsights(orgId, query),
    );
  }

  private async computeInsights(orgId: number, query: DashboardAnalyticsQueryDto) {
    const { start, end } = this.getDateRangeBounds(query);

    const wonStageIds = await this.getClosedStageIds(orgId, 'Closed Won');
    const lostStageIds = await this.getClosedStageIds(orgId, 'Closed Lost');
    const closedStageIds = [...wonStageIds, ...lostStageIds];

    // Leaderboard Users
    const leaderboardQb = this.userRepository.createQueryBuilder('user')
      .innerJoin('user.organizationUsers', 'ou')
      .where('ou.organizationId = :orgId', { orgId });
    const users = await leaderboardQb.getMany();

    const leaderboard: Array<{
      userId: number;
      firstName: string;
      lastName: string;
      avatar: string | null;
      wonDeals: number;
      wonRevenue: number;
      openPipelineValue: number;
      winRate: number;
      tasksCompleted: number;
      callsLogged: number;
    }> = [];

    for (const user of users) {
      // Won deals
      const dealsWonQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.ownerId = :userId', { userId: user.id })
        .andWhere('deal.deleted_at IS NULL')
        .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
      dealsWonQb.andWhere("NULLIF(deal.closedLostReason, '') IS NULL");
      if (wonStageIds.length > 0) dealsWonQb.andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds });
      else dealsWonQb.andWhere('1 = 0');
      
      const wonDealsRes = await dealsWonQb.select(['COUNT(deal.id) as count', 'SUM(deal.baseAmount) as revenue']).getRawOne();
      const wonDealsCount = Number(wonDealsRes?.count || 0);
      const wonRevenue = Number(wonDealsRes?.revenue || 0);

      // Lost deals for win rate
      const dealsLostQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.ownerId = :userId', { userId: user.id })
        .andWhere('deal.deleted_at IS NULL')
        .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
      dealsLostQb.andWhere(lostStageIds.length ? "(deal.stageId IN (:...lostStageIds) OR NULLIF(deal.closedLostReason, '') IS NOT NULL)" : "NULLIF(deal.closedLostReason, '') IS NOT NULL", { lostStageIds });
      const lostDealsCount = await dealsLostQb.getCount();

      const totalClosed = wonDealsCount + lostDealsCount;
      const winRate = totalClosed > 0 ? Number(((wonDealsCount / totalClosed) * 100).toFixed(1)) : 0;

      // Open pipeline value
      const openDealsQb = this.dealRepository.createQueryBuilder('deal')
        .where('deal.organizationId = :orgId', { orgId })
        .andWhere('deal.ownerId = :userId', { userId: user.id })
        .andWhere('deal.deleted_at IS NULL');
      openDealsQb.andWhere("NULLIF(deal.closedLostReason, '') IS NULL");
      if (closedStageIds.length > 0) openDealsQb.andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds });
      const openValRes = await openDealsQb.select('SUM(deal.baseAmount)', 'total').getRawOne();
      const openPipelineValue = Number(openValRes?.total || 0);

      // Tasks completed
      const tasksQb = this.taskRepository.createQueryBuilder('task')
        .where('task.organizationId = :orgId', { orgId })
        .andWhere('task.assignedTo = :userId', { userId: user.id })
        .andWhere('task.status = :status', { status: 'Completed' })
        .andWhere('task.updatedAt BETWEEN :start AND :end', { start, end });
      const tasksCompleted = await tasksQb.getCount();

      // Calls logged
      const callsQb = this.callLogRepository.createQueryBuilder('call')
        .where('call.organizationId = :orgId', { orgId })
        .andWhere('call.ownerId = :userId', { userId: user.id })
        .andWhere('call.createdAt BETWEEN :start AND :end', { start, end });
      const callsLogged = await callsQb.getCount();

      leaderboard.push({
        userId: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: null,
        wonDeals: wonDealsCount,
        wonRevenue: Number(wonRevenue.toFixed(2)),
        openPipelineValue: Number(openPipelineValue.toFixed(2)),
        winRate,
        tasksCompleted,
        callsLogged,
      });
    }

    leaderboard.sort((a, b) => b.wonRevenue - a.wonRevenue);

    // Top Companies
    const compQb = this.dealRepository.createQueryBuilder('deal')
      .innerJoin('deal.dealCompanies', 'dc')
      .innerJoin('dc.company', 'company')
      .where('deal.organizationId = :orgId', { orgId })
      .andWhere('deal.deleted_at IS NULL')
      .andWhere('deal.createdAt BETWEEN :start AND :end', { start, end });
    compQb.andWhere("NULLIF(deal.closedLostReason, '') IS NULL");
    if (closedStageIds.length > 0) compQb.andWhere('deal.stageId NOT IN (:...closedStageIds)', { closedStageIds });

    const topCompaniesRaw = await compQb
      .select(['company.id', 'company.name', 'SUM(deal.baseAmount) as total_amount'])
      .groupBy('company.id')
      .addGroupBy('company.name')
      .orderBy('total_amount', 'DESC')
      .limit(5)
      .getRawMany();

    const topCompanies = topCompaniesRaw.map(c => ({
      companyId: c.company_id,
      companyName: c.company_name,
      openPipelineValue: Number(c.total_amount || 0),
    }));

    // New Records Trend (Contacts & Companies created in period)
    const contactsTrendQb = this.contactRepository.createQueryBuilder('contact')
      .where('contact.organizationId = :orgId', { orgId })
      .andWhere('contact.createdAt BETWEEN :start AND :end', { start, end });
    const contactsCount = await contactsTrendQb.getCount();

    const companiesTrendQb = this.companyRepository.createQueryBuilder('company')
      .where('company.organizationId = :orgId', { orgId })
      .andWhere('company.createdAt BETWEEN :start AND :end', { start, end });
    const companiesCount = await companiesTrendQb.getCount();

    const newRecordsTrend = [
      {
        dateLabel: 'Current Scope',
        newContacts: contactsCount,
        newCompanies: companiesCount,
      },
    ];

    return {
      leaderboard,
      topCompanies,
      newRecordsTrend,
    };
  }
}
