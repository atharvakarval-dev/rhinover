import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Territory } from './entities/territory.entity';
import { SalesTeam } from './entities/sales-team.entity';
import { User } from '../users/entities/user.entity';
import { Lead } from '../leads/entities/lead.entity';
import { LeadStatus } from '../leads/enums/lead-status.enum';
import { CreateTerritoryDto } from './dto/create-territory.dto';
import { UpdateTerritoryDto } from './dto/update-territory.dto';
import { CreateSalesTeamDto } from './dto/create-sales-team.dto';
import { UpdateSalesTeamDto } from './dto/update-sales-team.dto';
import { SimulateRouteDto } from './dto/simulate-route.dto';
import { RoutingStrategy } from './enums/routing-strategy.enum';

@Injectable()
export class TerritoryService {
  constructor(
    @InjectRepository(Territory)
    private readonly territoryRepository: Repository<Territory>,
    @InjectRepository(SalesTeam)
    private readonly salesTeamRepository: Repository<SalesTeam>,
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Lead)
    private readonly leadRepository: Repository<Lead>,
    private readonly cls: ClsService,
  ) {}

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user) throw new BadRequestException('User context missing');
    return user;
  }

  // ==================== TERRITORIES ====================

  async create(dto: CreateTerritoryDto): Promise<Territory> {
    const user = this.currentUser();

    const territory = this.territoryRepository.create({
      ...dto,
      organizationId: user.organizationId,
      countries: dto.countries ?? [],
      postalCodes: dto.postalCodes ?? [],
      industries: dto.industries ?? [],
      memberIds: dto.memberIds ?? [],
      routingStrategy: dto.routingStrategy ?? RoutingStrategy.ROUND_ROBIN,
      isActive: dto.isActive ?? true,
      lastAssignedIndex: 0,
    });

    return await this.territoryRepository.save(territory);
  }

  async findAll(includeInactive = false): Promise<Territory[]> {
    const user = this.currentUser();
    const qb = this.territoryRepository
      .createQueryBuilder('territory')
      .leftJoinAndSelect('territory.manager', 'manager')
      .where('territory.organizationId = :orgId', { orgId: user.organizationId });

    if (!includeInactive) {
      qb.andWhere('territory.isActive = true');
    }

    return await qb.orderBy('territory.name', 'ASC').getMany();
  }

  async findOne(id: number): Promise<Territory> {
    const user = this.currentUser();
    const territory = await this.territoryRepository.findOne({
      where: { id, organizationId: user.organizationId },
      relations: ['manager'],
    });

    if (!territory) {
      throw new NotFoundException(`Territory #${id} not found`);
    }

    return territory;
  }

  async update(id: number, dto: UpdateTerritoryDto): Promise<Territory> {
    const territory = await this.findOne(id);
    Object.assign(territory, dto);
    return await this.territoryRepository.save(territory);
  }

  async remove(id: number): Promise<{ success: boolean }> {
    const territory = await this.findOne(id);
    await this.territoryRepository.remove(territory);
    return { success: true };
  }

  // ==================== LEAD ROUTING ENGINE ====================

  async routeLead(
    leadInput: { territory?: string; country?: string; industry?: string },
    organizationId: number,
    isSimulation = false,
  ): Promise<{
    ownerId: number | null;
    territoryName: string | null;
    strategy: RoutingStrategy | null;
    reason: string;
    assignedUser?: Partial<User> | null;
  }> {
    const territories = await this.territoryRepository.find({
      where: { organizationId, isActive: true },
      order: { id: 'ASC' },
    });

    if (territories.length === 0) {
      return {
        ownerId: null,
        territoryName: null,
        strategy: null,
        reason: 'No active territories configured for this organization.',
      };
    }

    // 1. Direct Territory Name Match
    let matched: Territory | null = null;
    let matchReason = '';

    if (leadInput.territory?.trim()) {
      const needle = leadInput.territory.trim().toLowerCase();
      matched =
        territories.find((t) => t.name.toLowerCase() === needle) ??
        territories.find((t) => t.name.toLowerCase().includes(needle)) ??
        null;
      if (matched) matchReason = `Direct territory match "${leadInput.territory}"`;
    }

    // 2. Country / Region Match
    if (!matched && leadInput.country?.trim()) {
      const countryNeedle = leadInput.country.trim().toLowerCase();
      matched =
        territories.find((t) =>
          (t.countries || []).some(
            (c) =>
              c.toLowerCase() === countryNeedle ||
              countryNeedle.includes(c.toLowerCase()),
          ),
        ) ?? null;
      if (matched) matchReason = `Country match "${leadInput.country}"`;
    }

    // 3. Industry Match
    if (!matched && leadInput.industry?.trim()) {
      const industryNeedle = leadInput.industry.trim().toLowerCase();
      matched =
        territories.find((t) =>
          (t.industries || []).some(
            (ind) => ind.toLowerCase() === industryNeedle,
          ),
        ) ?? null;
      if (matched) matchReason = `Industry match "${leadInput.industry}"`;
    }

    // 4. Fallback Default
    if (!matched) {
      matched =
        territories.find((t) => t.name.toLowerCase().includes('default')) ??
        territories[0];
      matchReason = `Fallback default territory "${matched.name}"`;
    }

    const members = matched.memberIds || [];
    let assignedOwnerId: number | null = null;
    const strategy = matched.routingStrategy || RoutingStrategy.ROUND_ROBIN;

    if (members.length > 0) {
      if (strategy === RoutingStrategy.ROUND_ROBIN) {
        const nextIdx = (matched.lastAssignedIndex || 0) % members.length;
        assignedOwnerId = members[nextIdx];

        if (!isSimulation) {
          matched.lastAssignedIndex = (matched.lastAssignedIndex + 1) % 1000000;
          await this.territoryRepository.save(matched);
        }
      } else if (strategy === RoutingStrategy.LOAD_BALANCED) {
        // Count active leads per rep
        const counts = await Promise.all(
          members.map(async (uid) => {
            const count = await this.leadRepository.count({
              where: {
                organizationId,
                ownerId: uid,
                converted: false,
                status: In([
                  LeadStatus.NEW,
                  LeadStatus.CONTACTED,
                  LeadStatus.IN_PROGRESS,
                ]),
              },
            });
            return { userId: uid, count };
          }),
        );

        counts.sort((a, b) => a.count - b.count);
        assignedOwnerId = counts[0].userId;
      } else if (strategy === RoutingStrategy.MANAGER_DEFAULT) {
        assignedOwnerId = matched.managerId ?? members[0];
      }
    } else if (matched.managerId) {
      assignedOwnerId = matched.managerId;
    }

    let assignedUser: Partial<User> | null = null;
    if (assignedOwnerId) {
      const found = await this.userRepository.findOne({
        where: { id: assignedOwnerId },
        select: ['id', 'firstName', 'lastName', 'email'],
      });
      if (found) {
        assignedUser = {
          id: found.id,
          firstName: found.firstName,
          lastName: found.lastName,
          email: found.email,
        };
      }
    }

    return {
      ownerId: assignedOwnerId,
      territoryName: matched.name,
      strategy,
      reason: `${matchReason} -> routed via ${strategy}`,
      assignedUser,
    };
  }

  async simulateRoute(dto: SimulateRouteDto) {
    const user = this.currentUser();
    return await this.routeLead(dto, user.organizationId, true);
  }

  // ==================== SALES HIERARCHY / TEAMS ====================

  async createSalesTeam(dto: CreateSalesTeamDto): Promise<SalesTeam> {
    const user = this.currentUser();

    const team = this.salesTeamRepository.create({
      ...dto,
      organizationId: user.organizationId,
      memberIds: dto.memberIds ?? [],
    });

    return await this.salesTeamRepository.save(team);
  }

  async findAllSalesTeams(): Promise<SalesTeam[]> {
    const user = this.currentUser();
    return await this.salesTeamRepository.find({
      where: { organizationId: user.organizationId },
      relations: ['leader', 'parentTeam'],
      order: { name: 'ASC' },
    });
  }

  async getSalesHierarchyTree(): Promise<SalesTeam[]> {
    const user = this.currentUser();
    const allTeams = await this.salesTeamRepository.find({
      where: { organizationId: user.organizationId },
      relations: ['leader'],
    });

    // Resolve members for each team
    const allMemberIds = Array.from(
      new Set(allTeams.flatMap((t) => t.memberIds || [])),
    );
    const users = allMemberIds.length
      ? await this.userRepository.find({
          where: { id: In(allMemberIds) },
          select: ['id', 'firstName', 'lastName', 'email'],
        })
      : [];
    const userMap = new Map(users.map((u) => [u.id, u]));

    const teamMap = new Map<number, any>();
    allTeams.forEach((t) => {
      teamMap.set(t.id, {
        ...t,
        members: (t.memberIds || []).map((id) => userMap.get(id)).filter(Boolean),
        childTeams: [],
      });
    });

    const roots: any[] = [];
    teamMap.forEach((team) => {
      if (team.parentTeamId && teamMap.has(team.parentTeamId)) {
        teamMap.get(team.parentTeamId).childTeams.push(team);
      } else {
        roots.push(team);
      }
    });

    return roots;
  }

  async updateSalesTeam(
    id: number,
    dto: UpdateSalesTeamDto,
  ): Promise<SalesTeam> {
    const user = this.currentUser();
    const team = await this.salesTeamRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });

    if (!team) throw new NotFoundException(`Sales Team #${id} not found`);

    if (dto.parentTeamId && dto.parentTeamId === id) {
      throw new BadRequestException('A team cannot be its own parent');
    }

    Object.assign(team, dto);
    return await this.salesTeamRepository.save(team);
  }

  async removeSalesTeam(id: number): Promise<{ success: boolean }> {
    const user = this.currentUser();
    const team = await this.salesTeamRepository.findOne({
      where: { id, organizationId: user.organizationId },
    });

    if (!team) throw new NotFoundException(`Sales Team #${id} not found`);

    await this.salesTeamRepository.remove(team);
    return { success: true };
  }
}
