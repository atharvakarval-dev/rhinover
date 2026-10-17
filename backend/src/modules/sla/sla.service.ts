import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityManager, In, IsNull, LessThan, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { LeadStatus } from '../leads/enums/lead-status.enum';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';
import { NotificationService } from '../notifications/notification.service';
import {
  DEFAULT_WORKING_HOURS,
  SlaPolicy,
} from './entities/sla-policy.entity';
import { CreateSlaPolicyDto, UpdateSlaPolicyDto } from './dto/sla-policy.dto';
import { SlaStatus } from './enums/sla-status.enum';
import { computeSlaDueDate } from './utils/sla-clock';

@Injectable()
export class SlaService {
  private readonly logger = new Logger(SlaService.name);

  constructor(
    @InjectRepository(SlaPolicy)
    private readonly policyRepository: Repository<SlaPolicy>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(OrganizationUser)
    private readonly membershipRepository: Repository<OrganizationUser>,
    private readonly notificationService: NotificationService,
    private readonly cls: ClsService,
  ) {}

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user) throw new BadRequestException('User context missing');
    return user;
  }

  private async requireAdmin(user: CurrentUserContext) {
    const membership = await this.membershipRepository.findOne({
      where: { userId: user.id, organizationId: user.organizationId },
      select: ['role'],
    });
    if (membership?.role !== OrganizationRole.ADMIN) {
      throw new ForbiddenException('Only organization admins can manage SLA policies.');
    }
  }

  // ==================== POLICY CRUD ====================

  async listPolicies(): Promise<SlaPolicy[]> {
    const user = this.currentUser();
    return this.policyRepository.find({
      where: { organizationId: user.organizationId },
      order: { priority: 'ASC', name: 'ASC' },
    });
  }

  async getPolicy(id: number): Promise<SlaPolicy> {
    const user = this.currentUser();
    const policy = await this.policyRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });
    if (!policy) throw new NotFoundException(`SLA policy #${id} not found`);
    return policy;
  }

  async createPolicy(dto: CreateSlaPolicyDto): Promise<SlaPolicy> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    this.validateWorkingHours(dto.workingHours);

    if (dto.isDefault) await this.clearDefault(user.organizationId);

    const policy = this.policyRepository.create({
      ...dto,
      organizationId: user.organizationId,
      businessHoursOnly: dto.businessHoursOnly ?? true,
      timezone: dto.timezone ?? 'UTC',
      workingHours: dto.workingHours ?? DEFAULT_WORKING_HOURS,
      holidays: dto.holidays ?? [],
      appliesToSources: dto.appliesToSources ?? [],
      appliesToTemperatures: dto.appliesToTemperatures ?? [],
      priority: dto.priority ?? 100,
      escalationUserId: dto.escalationUserId ?? null,
      isDefault: dto.isDefault ?? false,
      isActive: dto.isActive ?? true,
    });
    return this.policyRepository.save(policy);
  }

  async updatePolicy(id: number, dto: UpdateSlaPolicyDto): Promise<SlaPolicy> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    const policy = await this.getPolicy(id);
    this.validateWorkingHours(dto.workingHours);
    if (dto.isDefault) await this.clearDefault(user.organizationId, id);
    Object.assign(policy, dto);
    return this.policyRepository.save(policy);
  }

  async removePolicy(id: number): Promise<{ success: boolean }> {
    const user = this.currentUser();
    await this.requireAdmin(user);
    const policy = await this.getPolicy(id);
    await this.policyRepository.remove(policy);
    return { success: true };
  }

  private async clearDefault(organizationId: number, exceptId?: number) {
    const qb = this.policyRepository
      .createQueryBuilder()
      .update(SlaPolicy)
      .set({ isDefault: false })
      .where('organization_id = :organizationId', { organizationId });
    if (exceptId) qb.andWhere('id != :exceptId', { exceptId });
    await qb.execute();
  }

  private validateWorkingHours(wh?: Record<string, any>) {
    if (!wh) return;
    const re = /^([01]\d|2[0-3]):[0-5]\d$/;
    for (const [day, cfg] of Object.entries(wh)) {
      if (!cfg) continue;
      if (!re.test(cfg.start) || !re.test(cfg.end)) {
        throw new BadRequestException(`Invalid time format for ${day}. Use HH:mm.`);
      }
      if (cfg.enabled && cfg.start >= cfg.end) {
        throw new BadRequestException(`${day}: start time must be before end time.`);
      }
    }
  }

  // ==================== POLICY MATCHING & ATTACHMENT ====================

  private pickPolicy(policies: SlaPolicy[], lead: Lead): SlaPolicy | null {
    const matches = policies.filter((p) => {
      if (!p.isActive) return false;
      const srcOk =
        !p.appliesToSources?.length ||
        (!!lead.source &&
          p.appliesToSources.some(
            (s) => s.toLowerCase() === lead.source.toLowerCase(),
          ));
      const tempOk =
        !p.appliesToTemperatures?.length ||
        p.appliesToTemperatures.includes(lead.leadTemperature);
      return srcOk && tempOk;
    });
    if (!matches.length) return null;
    // Specific (filtered) policies beat the generic default; then priority.
    matches.sort((a, b) => {
      const aSpecific = a.appliesToSources?.length || a.appliesToTemperatures?.length ? 0 : 1;
      const bSpecific = b.appliesToSources?.length || b.appliesToTemperatures?.length ? 0 : 1;
      if (aSpecific !== bSpecific) return aSpecific - bSpecific;
      return a.priority - b.priority;
    });
    return matches[0];
  }

  /** Attaches the best-matching policy to a newly created lead. */
  async applyPolicyToLead(lead: Lead, manager?: EntityManager): Promise<void> {
    const repo = manager
      ? manager.getRepository(SlaPolicy)
      : this.policyRepository;
    const leadRepo = manager ? manager.getRepository(Lead) : this.leadRepository;

    const policies = await repo.find({
      where: { organizationId: lead.organizationId, isActive: true },
    });
    const policy = this.pickPolicy(policies, lead);
    if (!policy) return;

    const start = lead.createdAt ? new Date(lead.createdAt) : new Date();
    const due = computeSlaDueDate(start, policy.firstResponseMinutes, {
      businessHoursOnly: policy.businessHoursOnly,
      timezone: policy.timezone,
      workingHours: policy.workingHours,
      holidays: policy.holidays,
    });

    await leadRepo.update(
      { id: lead.id },
      {
        slaPolicyId: policy.id,
        slaDueAt: due,
        slaStatus: SlaStatus.PENDING,
      },
    );
    lead.slaPolicyId = policy.id;
    lead.slaDueAt = due;
    lead.slaStatus = SlaStatus.PENDING;
  }

  /** Attaches the best-matching SLA policy to a newly created Deal. */
  async applyPolicyToDeal(deal: Deal, manager?: EntityManager): Promise<void> {
    const repo = manager
      ? manager.getRepository(SlaPolicy)
      : this.policyRepository;
    const dealRepo = manager
      ? manager.getRepository(Deal)
      : this.dealRepository;

    const policies = await repo.find({
      where: { organizationId: deal.organizationId, isActive: true },
    });
    if (!policies.length) return;

    // Default policy or highest priority policy
    const policy = policies.find((p) => p.isDefault) || policies[0];
    if (!policy) return;

    const start = deal.createdAt ? new Date(deal.createdAt) : new Date();
    const due = computeSlaDueDate(start, policy.firstResponseMinutes, {
      businessHoursOnly: policy.businessHoursOnly,
      timezone: policy.timezone,
      workingHours: policy.workingHours,
      holidays: policy.holidays,
    });

    await dealRepo.update(
      { id: deal.id },
      {
        slaPolicyId: policy.id,
        slaDueAt: due,
        slaStatus: SlaStatus.PENDING,
      },
    );
    deal.slaPolicyId = policy.id;
    deal.slaDueAt = due;
    deal.slaStatus = SlaStatus.PENDING;
  }

  // ==================== FIRST RESPONSE TRACKING ====================

  /**
   * Records the first response for a lead (outbound call, email, status move,
   * manual). Idempotent: only the very first response is stored.
   */
  async markFirstResponse(
    leadId: number,
    organizationId: number,
    at: Date = new Date(),
  ): Promise<void> {
    try {
      const lead = await this.leadRepository.findOne({
        where: { id: leadId, organizationId },
        select: [
          'id',
          'organizationId',
          'firstResponseAt',
          'slaDueAt',
          'slaStatus',
          'slaBreachedAt',
        ],
      });
      if (!lead || lead.firstResponseAt) return;

      const breached =
        lead.slaStatus === SlaStatus.BREACHED ||
        (!!lead.slaDueAt && at.getTime() > new Date(lead.slaDueAt).getTime());

      let status = lead.slaStatus;
      if (lead.slaStatus !== SlaStatus.NOT_APPLICABLE) {
        status = breached ? SlaStatus.BREACHED : SlaStatus.MET;
      }

      await this.leadRepository.update(
        { id: leadId },
        {
          firstResponseAt: at,
          slaStatus: status,
          ...(breached && !lead.slaBreachedAt && status === SlaStatus.BREACHED
            ? { slaBreachedAt: at }
            : {}),
        },
      );
    } catch (error) {
      // SLA tracking must never block the originating action.
      this.logger.warn(`markFirstResponse failed for lead ${leadId}: ${error.message}`);
    }
  }

  /**
   * Records the first response for a deal (outbound call, email, status change).
   */
  async markFirstResponseForDeal(
    dealId: number,
    organizationId: number,
    at: Date = new Date(),
  ): Promise<void> {
    try {
      const deal = await this.dealRepository.findOne({
        where: { id: dealId, organizationId },
        select: [
          'id',
          'organizationId',
          'firstResponseAt',
          'slaDueAt',
          'slaStatus',
          'slaBreachedAt',
        ],
      });
      if (!deal || deal.firstResponseAt) return;

      const breached =
        deal.slaStatus === SlaStatus.BREACHED ||
        (!!deal.slaDueAt && at.getTime() > new Date(deal.slaDueAt).getTime());

      let status = deal.slaStatus;
      if (deal.slaStatus !== SlaStatus.NOT_APPLICABLE) {
        status = breached ? SlaStatus.BREACHED : SlaStatus.MET;
      }

      await this.dealRepository.update(
        { id: dealId },
        {
          firstResponseAt: at,
          slaStatus: status,
          ...(breached && !deal.slaBreachedAt && status === SlaStatus.BREACHED
            ? { slaBreachedAt: at }
            : {}),
        },
      );
    } catch (error) {
      this.logger.warn(`markFirstResponseForDeal failed for deal ${dealId}: ${error.message}`);
    }
  }

  async manualFirstResponse(leadId: number) {
    const user = this.currentUser();
    await this.markFirstResponse(leadId, user.organizationId);
    return this.leadSlaSnapshot(leadId);
  }

  async leadSlaSnapshot(leadId: number) {
    const user = this.currentUser();
    const lead = await this.leadRepository.findOne({
      where: { id: leadId, organizationId: user.organizationId },
    });
    if (!lead) throw new NotFoundException(`Lead #${leadId} not found`);
    const policy = lead.slaPolicyId
      ? await this.policyRepository.findOne({ where: { id: lead.slaPolicyId } })
      : null;
    const responseMinutes = lead.firstResponseAt
      ? Math.round(
          (new Date(lead.firstResponseAt).getTime() -
            new Date(lead.createdAt).getTime()) /
            60000,
        )
      : null;
    return {
      leadId: lead.id,
      policy: policy
        ? { id: policy.id, name: policy.name, firstResponseMinutes: policy.firstResponseMinutes, businessHoursOnly: policy.businessHoursOnly }
        : null,
      slaStatus: lead.slaStatus,
      slaDueAt: lead.slaDueAt,
      firstResponseAt: lead.firstResponseAt,
      slaBreachedAt: lead.slaBreachedAt,
      responseMinutes,
    };
  }

  // ==================== BREACH DETECTION (called by cron) ====================

  async checkBreaches(): Promise<number> {
    const now = new Date();
    const overdue = await this.leadRepository.find({
      where: {
        slaStatus: SlaStatus.PENDING,
        firstResponseAt: IsNull(),
        slaDueAt: LessThan(now),
        converted: false,
        status: In([LeadStatus.NEW, LeadStatus.CONTACTED, LeadStatus.IN_PROGRESS]),
      },
      take: 500,
    });

    for (const lead of overdue) {
      try {
        await this.leadRepository.update(
          { id: lead.id },
          { slaStatus: SlaStatus.BREACHED, slaBreachedAt: now },
        );

        const policy = lead.slaPolicyId
          ? await this.policyRepository.findOne({ where: { id: lead.slaPolicyId } })
          : null;

        const recipients = new Set<number>();
        if (lead.ownerId) recipients.add(lead.ownerId);
        if (policy?.escalationUserId) recipients.add(policy.escalationUserId);

        for (const userId of recipients) {
          const isEscalation = userId === policy?.escalationUserId && userId !== lead.ownerId;
          await this.notificationService.create({
            organizationId: lead.organizationId,
            userId,
            type: 'sla_breach',
            title: isEscalation ? 'SLA breach escalation' : 'SLA breached: respond now',
            message: `Lead "${lead.leadName}" missed its ${policy?.firstResponseMinutes ?? ''}-minute first-response SLA${policy ? ` (${policy.name})` : ''}.`,
            meta: { leadId: lead.id, policyId: policy?.id ?? null, escalation: isEscalation },
          });
        }
      } catch (error) {
        this.logger.error(`Failed to process SLA breach for lead ${lead.id}: ${error.message}`);
      }
    }

    if (overdue.length) this.logger.log(`Flagged ${overdue.length} SLA breaches`);
    return overdue.length;
  }

  // ==================== ANALYTICS ====================

  async stats(days = 30) {
    const user = this.currentUser();
    const since = new Date(Date.now() - days * 86400000);

    const base = () =>
      this.leadRepository
        .createQueryBuilder('lead')
        .where('lead.organizationId = :orgId', { orgId: user.organizationId })
        .andWhere('lead.deletedAt IS NULL')
        .andWhere('lead.createdAt >= :since', { since })
        .andWhere("lead.slaStatus != 'NOT_APPLICABLE'");

    const byStatus = await base()
      .select('lead.slaStatus', 'status')
      .addSelect('COUNT(*)', 'count')
      .groupBy('lead.slaStatus')
      .getRawMany<{ status: string; count: string }>();

    const counts: Record<string, number> = { PENDING: 0, MET: 0, BREACHED: 0 };
    byStatus.forEach((r) => (counts[r.status] = Number(r.count)));

    const avgRow = await base()
      .select(
        'AVG(EXTRACT(EPOCH FROM (lead.firstResponseAt - lead.createdAt)) / 60)',
        'avg',
      )
      .andWhere('lead.firstResponseAt IS NOT NULL')
      .getRawOne<{ avg: string | null }>();

    const byOwner = await base()
      .leftJoin('lead.owner', 'owner')
      .select('lead.ownerId', 'ownerId')
      .addSelect("TRIM(CONCAT(owner.firstName, ' ', COALESCE(owner.lastName, '')))", 'ownerName')
      .addSelect("SUM(CASE WHEN lead.slaStatus = 'MET' THEN 1 ELSE 0 END)", 'met')
      .addSelect("SUM(CASE WHEN lead.slaStatus = 'BREACHED' THEN 1 ELSE 0 END)", 'breached')
      .addSelect("SUM(CASE WHEN lead.slaStatus = 'PENDING' THEN 1 ELSE 0 END)", 'pending')
      .addSelect(
        'AVG(EXTRACT(EPOCH FROM (lead.firstResponseAt - lead.createdAt)) / 60)',
        'avgMinutes',
      )
      .groupBy('lead.ownerId')
      .addGroupBy('owner.firstName')
      .addGroupBy('owner.lastName')
      .getRawMany();

    const resolved = counts.MET + counts.BREACHED;
    return {
      days,
      total: counts.PENDING + resolved,
      met: counts.MET,
      breached: counts.BREACHED,
      pending: counts.PENDING,
      compliancePercent: resolved ? Math.round((counts.MET / resolved) * 1000) / 10 : null,
      avgResponseMinutes: avgRow?.avg ? Math.round(Number(avgRow.avg) * 10) / 10 : null,
      leaderboard: byOwner
        .map((r) => {
          const met = Number(r.met);
          const breached = Number(r.breached);
          const done = met + breached;
          return {
            ownerId: r.ownerId ? Number(r.ownerId) : null,
            ownerName: r.ownerName?.trim() || 'Unassigned',
            met,
            breached,
            pending: Number(r.pending),
            compliancePercent: done ? Math.round((met / done) * 1000) / 10 : null,
            avgMinutes: r.avgMinutes ? Math.round(Number(r.avgMinutes) * 10) / 10 : null,
          };
        })
        .sort((a, b) => (b.compliancePercent ?? -1) - (a.compliancePercent ?? -1)),
    };
  }

  async atRisk(limit = 20) {
    const user = this.currentUser();
    return this.leadRepository.find({
      where: {
        organizationId: user.organizationId,
        slaStatus: In([SlaStatus.PENDING, SlaStatus.BREACHED]),
        firstResponseAt: IsNull(),
        converted: false,
      },
      relations: ['owner'],
      order: { slaDueAt: 'ASC' },
      take: limit,
    });
  }

  // ==================== STAGE DWELL-TIME SLA ====================

  async checkStageDwellBreaches(): Promise<number> {
    const now = new Date();
    const overdueDeals = await this.dealRepository.find({
      where: {
        stageDwellStatus: SlaStatus.PENDING,
        stageDwellDueAt: LessThan(now),
      },
      relations: ['stage', 'pipeline', 'owner'],
      take: 500,
    });

    for (const deal of overdueDeals) {
      try {
        await this.dealRepository.update(
          { id: deal.id },
          {
            stageDwellStatus: SlaStatus.BREACHED,
            stageDwellBreachedAt: now,
          },
        );

        const policy = deal.slaPolicyId
          ? await this.policyRepository.findOne({ where: { id: deal.slaPolicyId } })
          : null;

        const recipients = new Set<number>();
        if (deal.ownerId) {
          recipients.add(deal.ownerId);
        } else {
          const orgAdmin = await this.membershipRepository.findOne({
            where: {
              organizationId: deal.organizationId,
              role: OrganizationRole.ADMIN,
            },
          });
          if (orgAdmin) recipients.add(orgAdmin.userId);
        }
        if (policy?.escalationUserId) recipients.add(policy.escalationUserId);

        const stageName = deal.stage?.name || 'Current Stage';
        const dwellLimit = deal.stage?.maxDwellHours ? `${deal.stage.maxDwellHours}h` : '';

        for (const userId of recipients) {
          const isEscalation =
            userId === policy?.escalationUserId && userId !== deal.ownerId;
          await this.notificationService.create({
            organizationId: deal.organizationId,
            userId,
            type: 'stage_dwell_breach',
            title: isEscalation
              ? '⚠️ Escalation: Deal Stagnation Alert'
              : '⚠️ Stage SLA Breached: Deal Stagnating',
            message: `Deal "${deal.name}" exceeded the ${dwellLimit} dwell limit in stage "${stageName}".`,
            meta: {
              dealId: deal.id,
              stageId: deal.stageId,
              dwellHours: deal.stage?.maxDwellHours,
              escalation: isEscalation,
            },
          });
        }
      } catch (error: any) {
        this.logger.error(
          `Failed to process stage dwell breach for deal ${deal.id}: ${error?.message || error}`,
        );
      }
    }

    if (overdueDeals.length) {
      this.logger.log(`Flagged ${overdueDeals.length} stage dwell breaches on deals`);
    }
    return overdueDeals.length;
  }

  async getStagnantDeals(limit = 50) {
    const user = this.currentUser();
    return this.dealRepository.find({
      where: {
        organizationId: user.organizationId,
        stageDwellStatus: In([SlaStatus.BREACHED, SlaStatus.PENDING]),
      },
      relations: ['stage', 'pipeline', 'owner'],
      order: { stageDwellDueAt: 'ASC' },
      take: limit,
    });
  }
}
