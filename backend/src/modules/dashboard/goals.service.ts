import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Goal } from './entities/goal.entity';
import {
  GoalCadence,
  GoalObject,
  GoalPaceStatus,
  GoalStatus,
} from './enums/goal.enum';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { User } from '../users/entities/user.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import {
  CreateGoalDto,
  ListGoalsQueryDto,
  UpdateGoalDto,
} from './dto/goal.dto';

export interface GoalWithProgress {
  id: number;
  name: string;
  goalObject: GoalObject;
  targetAmount: number;
  currentAmount: number;
  remainingAmount: number;
  progressPct: number;
  elapsedPct: number;
  paceStatus: GoalPaceStatus;
  cadence: GoalCadence;
  status: GoalStatus;
  currency: string | null;
  periodStart: string;
  periodEnd: string;
  ownerId: number | null;
  ownerName: string | null;
  pipelineId: number | null;
  pipelineName: string | null;
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class GoalsService {
  constructor(
    private readonly cls: ClsService,
    @InjectRepository(Goal)
    private readonly goalRepository: Repository<Goal>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(CallLog)
    private readonly callLogRepository: Repository<CallLog>,
    @InjectRepository(Stage)
    private readonly stageRepository: Repository<Stage>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Pipeline)
    private readonly pipelineRepository: Repository<Pipeline>,
  ) {}

  private getCurrentOrgId(): number {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!currentUser?.organizationId) {
      throw new BadRequestException('Organization context is required');
    }
    return currentUser.organizationId;
  }

  private getCadenceBounds(cadence: GoalCadence, now = new Date()) {
    const year = now.getFullYear();
    const month = now.getMonth();
    let start: Date;
    let end: Date;

    switch (cadence) {
      case GoalCadence.WEEKLY: {
        start = new Date(year, month, now.getDate());
        const day = start.getDay();
        const diff = start.getDate() - day + (day === 0 ? -6 : 1);
        start.setDate(diff);
        start.setHours(0, 0, 0, 0);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      }
      case GoalCadence.QUARTERLY: {
        const quarter = Math.floor(month / 3);
        start = new Date(year, quarter * 3, 1, 0, 0, 0, 0);
        end = new Date(year, quarter * 3 + 3, 0, 23, 59, 59, 999);
        break;
      }
      case GoalCadence.YEARLY: {
        start = new Date(year, 0, 1, 0, 0, 0, 0);
        end = new Date(year, 11, 31, 23, 59, 59, 999);
        break;
      }
      case GoalCadence.MONTHLY:
      default: {
        start = new Date(year, month, 1, 0, 0, 0, 0);
        end = new Date(year, month + 1, 0, 23, 59, 59, 999);
        break;
      }
    }

    const totalMs = Math.max(1, end.getTime() - start.getTime());
    const elapsedMs = Math.min(totalMs, Math.max(0, now.getTime() - start.getTime()));
    const elapsedPct = Number(((elapsedMs / totalMs) * 100).toFixed(1));

    return { start, end, elapsedPct };
  }

  private async getWonStageIds(orgId: number): Promise<number[]> {
    const stages = await this.stageRepository
      .createQueryBuilder('stage')
      .innerJoin('stage.pipeline', 'pipeline')
      .where('pipeline.organizationId = :orgId', { orgId })
      .andWhere('LOWER(stage.name) ~ :pattern', {
        pattern: '(^|[^a-z])won([^a-z]|$)',
      })
      .select('stage.id', 'id')
      .getRawMany();
    return stages.map((s) => Number(s.id));
  }

  private async computeCurrentAmount(
    goal: Goal,
    wonStageIds: number[],
    start: Date,
    end: Date,
  ): Promise<number> {
    const orgId = goal.organizationId;

    switch (goal.goalObject) {
      case GoalObject.DEAL: {
        if (wonStageIds.length === 0) return 0;
        const qb = this.dealRepository
          .createQueryBuilder('deal')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deletedAt IS NULL')
          .andWhere("NULLIF(deal.closedLostReason, '') IS NULL")
          .andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds })
          .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('deal.ownerId = :ownerId', { ownerId: goal.ownerId });
        }
        if (goal.pipelineId) {
          qb.andWhere('deal.pipelineId = :pipelineId', {
            pipelineId: goal.pipelineId,
          });
        }
        const raw = await qb
          .select('COALESCE(SUM(COALESCE(deal.baseAmount, deal.amount, 0)), 0)', 'total')
          .getRawOne();
        return Number(raw?.total || 0);
      }
      case GoalObject.DEAL_COUNT: {
        if (wonStageIds.length === 0) return 0;
        const qb = this.dealRepository
          .createQueryBuilder('deal')
          .where('deal.organizationId = :orgId', { orgId })
          .andWhere('deal.deletedAt IS NULL')
          .andWhere("NULLIF(deal.closedLostReason, '') IS NULL")
          .andWhere('deal.stageId IN (:...wonStageIds)', { wonStageIds })
          .andWhere('deal.closeDate BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('deal.ownerId = :ownerId', { ownerId: goal.ownerId });
        }
        if (goal.pipelineId) {
          qb.andWhere('deal.pipelineId = :pipelineId', {
            pipelineId: goal.pipelineId,
          });
        }
        return qb.getCount();
      }
      case GoalObject.LEAD: {
        const qb = this.leadRepository
          .createQueryBuilder('lead')
          .where('lead.organizationId = :orgId', { orgId })
          .andWhere('lead.deletedAt IS NULL')
          .andWhere('lead.createdAt BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('lead.ownerId = :ownerId', { ownerId: goal.ownerId });
        }
        return qb.getCount();
      }
      case GoalObject.CONTACT: {
        const qb = this.contactRepository
          .createQueryBuilder('contact')
          .where('contact.organizationId = :orgId', { orgId })
          .andWhere('contact.deletedAt IS NULL')
          .andWhere('contact.createdAt BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('contact.ownerId = :ownerId', { ownerId: goal.ownerId });
        }
        return qb.getCount();
      }
      case GoalObject.COMPANY: {
        const qb = this.companyRepository
          .createQueryBuilder('company')
          .where('company.organizationId = :orgId', { orgId })
          .andWhere('company.deletedAt IS NULL')
          .andWhere('company.createdAt BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('company.ownerId = :ownerId', { ownerId: goal.ownerId });
        }
        return qb.getCount();
      }
      case GoalObject.CALL_LOG: {
        const qb = this.callLogRepository
          .createQueryBuilder('callLog')
          .where('callLog.organizationId = :orgId', { orgId })
          .andWhere('callLog.createdAt BETWEEN :start AND :end', { start, end });
        if (goal.ownerId) {
          qb.andWhere('callLog.userId = :ownerId', { ownerId: goal.ownerId });
        }
        return qb.getCount();
      }
      default:
        return 0;
    }
  }

  private getPaceStatus(progressPct: number, elapsedPct: number): GoalPaceStatus {
    if (progressPct >= 100) return GoalPaceStatus.ACHIEVED;
    if (progressPct >= elapsedPct * 0.9) return GoalPaceStatus.ON_TRACK;
    if (progressPct >= elapsedPct * 0.6) return GoalPaceStatus.AT_RISK;
    return GoalPaceStatus.BEHIND;
  }

  private async enrichGoal(
    goal: Goal,
    wonStageIds: number[],
  ): Promise<GoalWithProgress> {
    const { start, end, elapsedPct } = this.getCadenceBounds(goal.cadence);
    const currentAmount = Number(
      (await this.computeCurrentAmount(goal, wonStageIds, start, end)).toFixed(2),
    );
    const targetAmount = Number(goal.targetAmount || 0);
    const rawPct = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;
    const progressPct = Number(rawPct.toFixed(1));
    const remainingAmount = Number(Math.max(0, targetAmount - currentAmount).toFixed(2));
    const ownerName = goal.owner
      ? [goal.owner.firstName, goal.owner.lastName].filter(Boolean).join(' ').trim() ||
        goal.owner.email ||
        null
      : null;

    return {
      id: goal.id,
      name: goal.name,
      goalObject: goal.goalObject,
      targetAmount,
      currentAmount,
      remainingAmount,
      progressPct,
      elapsedPct,
      paceStatus: this.getPaceStatus(progressPct, elapsedPct),
      cadence: goal.cadence,
      status: goal.status,
      currency: goal.currency || null,
      periodStart: start.toISOString(),
      periodEnd: end.toISOString(),
      ownerId: goal.ownerId ?? null,
      ownerName,
      pipelineId: goal.pipelineId ?? null,
      pipelineName: goal.pipeline?.name ?? null,
      createdAt: goal.createdAt,
      updatedAt: goal.updatedAt,
    };
  }

  private async validateScopeRefs(
    orgId: number,
    ownerId?: number | null,
    pipelineId?: number | null,
  ) {
    if (ownerId) {
      const user = await this.userRepository.findOne({ where: { id: ownerId } });
      if (!user) {
        throw new BadRequestException(`Owner user #${ownerId} not found`);
      }
    }
    if (pipelineId) {
      const pipeline = await this.pipelineRepository.findOne({
        where: { id: pipelineId, organizationId: orgId },
      });
      if (!pipeline) {
        throw new BadRequestException(`Pipeline #${pipelineId} not found`);
      }
    }
  }

  async list(query: ListGoalsQueryDto) {
    const orgId = this.getCurrentOrgId();
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 10));

    const qb = this.goalRepository
      .createQueryBuilder('goal')
      .leftJoinAndSelect('goal.owner', 'owner')
      .leftJoinAndSelect('goal.pipeline', 'pipeline')
      .where('goal.organizationId = :orgId', { orgId })
      .andWhere('goal.deletedAt IS NULL');

    if (query.status) {
      qb.andWhere('goal.status = :status', { status: query.status });
    }
    if (query.goalObject) {
      qb.andWhere('goal.goalObject = :goalObject', {
        goalObject: query.goalObject,
      });
    }
    if (query.cadence) {
      qb.andWhere('goal.cadence = :cadence', { cadence: query.cadence });
    }
    if (query.ownerId) {
      qb.andWhere('goal.ownerId = :ownerId', { ownerId: query.ownerId });
    }
    if (query.pipelineId) {
      qb.andWhere('goal.pipelineId = :pipelineId', {
        pipelineId: query.pipelineId,
      });
    }
    if (query.search?.trim()) {
      qb.andWhere('LOWER(goal.name) LIKE :search', {
        search: `%${query.search.trim().toLowerCase()}%`,
      });
    }

    qb.orderBy('goal.createdAt', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [goals, total] = await qb.getManyAndCount();
    const wonStageIds = goals.some(
      (g) =>
        g.goalObject === GoalObject.DEAL ||
        g.goalObject === GoalObject.DEAL_COUNT,
    )
      ? await this.getWonStageIds(orgId)
      : [];

    const items = await Promise.all(
      goals.map((g) => this.enrichGoal(g, wonStageIds)),
    );

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async getSummary(filters?: { ownerId?: number; pipelineId?: number }) {
    const orgId = this.getCurrentOrgId();

    const qb = this.goalRepository
      .createQueryBuilder('goal')
      .leftJoinAndSelect('goal.owner', 'owner')
      .leftJoinAndSelect('goal.pipeline', 'pipeline')
      .where('goal.organizationId = :orgId', { orgId })
      .andWhere('goal.deletedAt IS NULL')
      .andWhere('goal.status = :status', { status: GoalStatus.ACTIVE });

    if (filters?.ownerId) {
      qb.andWhere('(goal.ownerId = :ownerId OR goal.ownerId IS NULL)', {
        ownerId: filters.ownerId,
      });
    }
    if (filters?.pipelineId) {
      qb.andWhere(
        '(goal.pipelineId = :pipelineId OR goal.pipelineId IS NULL)',
        { pipelineId: filters.pipelineId },
      );
    }

    qb.orderBy('goal.createdAt', 'DESC').take(8);

    const goals = await qb.getMany();
    const wonStageIds = goals.some(
      (g) =>
        g.goalObject === GoalObject.DEAL ||
        g.goalObject === GoalObject.DEAL_COUNT,
    )
      ? await this.getWonStageIds(orgId)
      : [];

    const items = await Promise.all(
      goals.map((g) => this.enrichGoal(g, wonStageIds)),
    );

    const achievedCount = items.filter((g) => g.paceStatus === GoalPaceStatus.ACHIEVED).length;
    const onTrackCount = items.filter((g) => g.paceStatus === GoalPaceStatus.ON_TRACK).length;
    const atRiskCount = items.filter((g) => g.paceStatus === GoalPaceStatus.AT_RISK).length;
    const behindCount = items.filter((g) => g.paceStatus === GoalPaceStatus.BEHIND).length;

    return {
      goals: items,
      stats: {
        total: items.length,
        achieved: achievedCount,
        onTrack: onTrackCount,
        atRisk: atRiskCount,
        behind: behindCount,
      },
    };
  }

  async getOne(id: number): Promise<GoalWithProgress> {
    const orgId = this.getCurrentOrgId();
    const goal = await this.goalRepository.findOne({
      where: { id, organizationId: orgId },
      relations: ['owner', 'pipeline'],
    });
    if (!goal) {
      throw new NotFoundException(`Goal #${id} not found`);
    }
    const wonStageIds =
      goal.goalObject === GoalObject.DEAL ||
      goal.goalObject === GoalObject.DEAL_COUNT
        ? await this.getWonStageIds(orgId)
        : [];
    return this.enrichGoal(goal, wonStageIds);
  }

  async create(dto: CreateGoalDto): Promise<GoalWithProgress> {
    const orgId = this.getCurrentOrgId();
    await this.validateScopeRefs(orgId, dto.ownerId, dto.pipelineId);

    const goal = this.goalRepository.create({
      name: dto.name.trim(),
      goalObject: dto.goalObject,
      targetAmount: dto.targetAmount,
      cadence: dto.cadence,
      status: dto.status ?? GoalStatus.ACTIVE,
      currency: dto.currency ? dto.currency.toUpperCase() : null,
      organizationId: orgId,
      ownerId: dto.ownerId ?? null,
      pipelineId: dto.pipelineId ?? null,
    });

    const saved = await this.goalRepository.save(goal);
    return this.getOne(saved.id);
  }

  async update(id: number, dto: UpdateGoalDto): Promise<GoalWithProgress> {
    const orgId = this.getCurrentOrgId();
    const goal = await this.goalRepository.findOne({
      where: { id, organizationId: orgId },
    });
    if (!goal) {
      throw new NotFoundException(`Goal #${id} not found`);
    }

    await this.validateScopeRefs(
      orgId,
      dto.ownerId !== undefined ? dto.ownerId : goal.ownerId,
      dto.pipelineId !== undefined ? dto.pipelineId : goal.pipelineId,
    );

    if (dto.name !== undefined) goal.name = dto.name.trim();
    if (dto.goalObject !== undefined) goal.goalObject = dto.goalObject;
    if (dto.targetAmount !== undefined) goal.targetAmount = dto.targetAmount;
    if (dto.cadence !== undefined) goal.cadence = dto.cadence;
    if (dto.status !== undefined) goal.status = dto.status;
    if (dto.currency !== undefined) {
      goal.currency = dto.currency ? dto.currency.toUpperCase() : null;
    }
    if (dto.ownerId !== undefined) goal.ownerId = dto.ownerId;
    if (dto.pipelineId !== undefined) goal.pipelineId = dto.pipelineId;

    await this.goalRepository.save(goal);
    return this.getOne(goal.id);
  }

  async remove(id: number): Promise<{ deleted: true; id: number }> {
    const orgId = this.getCurrentOrgId();
    const goal = await this.goalRepository.findOne({
      where: { id, organizationId: orgId },
    });
    if (!goal) {
      throw new NotFoundException(`Goal #${id} not found`);
    }
    await this.goalRepository.softRemove(goal);
    return { deleted: true, id };
  }
}
