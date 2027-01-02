import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { IsObject, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';
import { WorkspaceRole } from './entities/workspace-role.entity';
import { validateAccess } from './role-policy';

export class SaveRoleDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsObject()
  access: unknown;
}

export class AssignRoleMemberDto {
  @IsString()
  @MinLength(1)
  role: string; // 'Admin' | 'Member' | 'custom:<id>'
}

@Injectable()
export class RolesService {
  constructor(private readonly db: DataSource, private readonly cls: ClsService) {}
  private current() { return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER); }

  private async membership() {
    const user = this.current();
    const member = await this.db.getRepository(OrganizationUser).findOne({
      where: { userId: user.id, organizationId: user.organizationId },
      relations: ['customRole'],
    });
    if (!member) throw new ForbiddenException('Workspace membership required.');
    return member;
  }

  async getAccess() {
    const member = await this.membership();
    const isCustom =
      member.customRoleId != null ||
      ![String(OrganizationRole.ADMIN), String(OrganizationRole.MEMBER)].includes(member.role);
    const role = member.customRole;
    const access = role?.organizationId === member.organizationId ? validateAccess(role.access) : null;
    return {
      role: member.role,
      roleName: role?.name ?? member.role,
      isCustom,
      access,
      canManageRoles: member.role === OrganizationRole.ADMIN && !isCustom,
    };
  }

  private async admin() {
    const member = await this.membership();
    if (member.role !== OrganizationRole.ADMIN || member.customRoleId != null) {
      throw new ForbiddenException('Only workspace admins can manage roles.');
    }
    return member;
  }

  async list() {
    const adminMember = await this.admin();
    const organizationId = adminMember.organizationId;
    const roles = await this.db.getRepository(WorkspaceRole).find({
      where: { organizationId },
      order: { name: 'ASC' },
    });
    const members = await this.db.getRepository(OrganizationUser).find({
      where: { organizationId },
      select: ['id', 'role', 'customRoleId'],
    });

    const systemCount = (roleName: string) =>
      members.filter((m) => m.customRoleId == null && m.role === roleName).length;
    const customCount = (id: number) =>
      members.filter((m) => m.customRoleId === id || m.role === `custom:${id}`).length;

    return {
      roles: [
        {
          id: null,
          value: 'Admin',
          name: 'Admin',
          description: 'Full workspace administration.',
          system: true,
          members: systemCount(OrganizationRole.ADMIN),
          access: null,
        },
        {
          id: null,
          value: 'Member',
          name: 'Member',
          description: 'Existing standard workspace access.',
          system: true,
          members: systemCount(OrganizationRole.MEMBER),
          access: null,
        },
        ...roles.map((r) => ({
          id: r.id,
          value: `custom:${r.id}`,
          name: r.name,
          description: r.description,
          system: false,
          members: customCount(r.id),
          access: r.access,
        })),
      ],
    };
  }

  async getMembers(id: number) {
    const adminMember = await this.admin();
    const organizationId = adminMember.organizationId;
    const role = await this.db.getRepository(WorkspaceRole).findOne({
      where: { id, organizationId },
    });
    if (!role) throw new NotFoundException('Role not found.');

    const members = await this.db
      .getRepository(OrganizationUser)
      .createQueryBuilder('ou')
      .leftJoinAndSelect('ou.user', 'user')
      .where('ou.organizationId = :organizationId', { organizationId })
      .andWhere('(ou.customRoleId = :id OR ou.role = :roleKey)', {
        id,
        roleKey: `custom:${id}`,
      })
      .orderBy('user.firstName', 'ASC')
      .getMany();

    return {
      roleId: id,
      roleName: role.name,
      members: members.map((m) => ({
        id: m.id,
        userId: m.userId,
        name:
          [m.user?.firstName, m.user?.lastName].filter(Boolean).join(' ').trim() ||
          m.user?.email ||
          `User #${m.userId}`,
        email: m.user?.email ?? '',
        role: m.role,
        customRoleId: m.customRoleId,
      })),
    };
  }

  async assignMember(memberId: number, dto: AssignRoleMemberDto) {
    const adminMember = await this.admin();
    const organizationId = adminMember.organizationId;
    const memberRepo = this.db.getRepository(OrganizationUser);
    const target = await memberRepo.findOne({
      where: { id: memberId, organizationId },
    });
    if (!target) throw new NotFoundException('Workspace member not found.');

    const targetRole = dto.role.trim();
    if (target.id === adminMember.id && targetRole !== OrganizationRole.ADMIN) {
      throw new BadRequestException('You cannot remove your own Admin access.');
    }

    if (targetRole === OrganizationRole.ADMIN || targetRole === OrganizationRole.MEMBER) {
      target.role = targetRole as OrganizationRole;
      target.customRoleId = null;
    } else if (targetRole.startsWith('custom:')) {
      const roleId = Number(targetRole.slice('custom:'.length));
      if (!Number.isInteger(roleId) || roleId <= 0) {
        throw new BadRequestException('Invalid custom role identifier.');
      }
      const exists = await this.db.getRepository(WorkspaceRole).findOne({
        where: { id: roleId, organizationId },
      });
      if (!exists) throw new NotFoundException('Target custom role not found.');
      target.role = `custom:${roleId}` as OrganizationRole;
      target.customRoleId = roleId;
    } else {
      throw new BadRequestException('Invalid role value.');
    }

    await memberRepo.save(target);
    return { message: 'Member role updated.', memberId: target.id, role: target.role };
  }

  async save(dto: SaveRoleDto, id?: number) {
    const adminMember = await this.admin();
    const organizationId = adminMember.organizationId;
    const name = dto.name.trim();
    if (!name || /^(admin|member)$/i.test(name)) {
      throw new BadRequestException('Choose a distinct custom role name.');
    }
    const access = validateAccess(dto.access);
    if (!access) {
      throw new BadRequestException('Invalid access levels or missing required module access.');
    }

    const repo = this.db.getRepository(WorkspaceRole);
    const existing =
      id === undefined ? null : await repo.findOne({ where: { id, organizationId } });
    if (id !== undefined && !existing) throw new NotFoundException('Role not found.');

    // Case-insensitive duplicate check inside the same workspace
    const dupQb = repo
      .createQueryBuilder('r')
      .where('r.organizationId = :organizationId', { organizationId })
      .andWhere('LOWER(r.name) = LOWER(:name)', { name });
    if (id !== undefined) dupQb.andWhere('r.id != :id', { id });
    if (await dupQb.getOne()) {
      throw new ConflictException('A role with this name already exists.');
    }

    try {
      const role = await repo.save(
        repo.create({
          ...existing,
          organizationId,
          name,
          description: dto.description?.trim() ?? '',
          access,
        }),
      );
      return { id: role.id, message: id === undefined ? 'Role created.' : 'Role updated.' };
    } catch (error) {
      if ((error as { code?: string }).code === '23505') {
        throw new ConflictException('A role with this name already exists.');
      }
      throw error;
    }
  }

  async remove(id: number) {
    const adminMember = await this.admin();
    const organizationId = adminMember.organizationId;
    const repo = this.db.getRepository(WorkspaceRole);
    const assignedCount = await this.db
      .getRepository(OrganizationUser)
      .createQueryBuilder('ou')
      .where('ou.organizationId = :organizationId', { organizationId })
      .andWhere('(ou.customRoleId = :id OR ou.role = :roleKey)', {
        id,
        roleKey: `custom:${id}`,
      })
      .getCount();
    if (assignedCount > 0) {
      throw new ConflictException(
        `Reassign all ${assignedCount} member(s) before deleting this role.`,
      );
    }
    try {
      const result = await repo.delete({ id, organizationId });
      if (!result.affected) throw new NotFoundException('Role not found.');
    } catch (error) {
      if ((error as { code?: string }).code === '23503') {
        throw new ConflictException('Reassign all members before deleting this role.');
      }
      throw error;
    }
    return { message: 'Role deleted.' };
  }
}
