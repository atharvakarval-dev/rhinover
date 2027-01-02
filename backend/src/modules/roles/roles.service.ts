import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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
  @IsString() @MinLength(1) @MaxLength(80) name: string;
  @IsOptional() @IsString() @MaxLength(500) description?: string;
  @IsObject() access: unknown;
}

@Injectable()
export class RolesService {
  constructor(private readonly db: DataSource, private readonly cls: ClsService) {}
  private current() { return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER); }

  private async membership() {
    const user = this.current();
    const member = await this.db.getRepository(OrganizationUser).findOne({
      where: { userId: user.id, organizationId: user.organizationId }, relations: ['customRole'],
    });
    if (!member) throw new ForbiddenException('Workspace membership required.');
    return member;
  }

  async getAccess() {
    const member = await this.membership();
    const isCustom = member.customRoleId != null || ![String(OrganizationRole.ADMIN), String(OrganizationRole.MEMBER)].includes(member.role);
    const role = member.customRole;
    const access = role?.organizationId === member.organizationId ? validateAccess(role.access) : null;
    return { role: member.role, roleName: role?.name ?? member.role, isCustom, access, canManageRoles: member.role === OrganizationRole.ADMIN && !isCustom };
  }

  private async admin() {
    const member = await this.membership();
    if (member.role !== OrganizationRole.ADMIN || member.customRoleId != null) throw new ForbiddenException('Only workspace admins can manage roles.');
    return member.organizationId;
  }

  async list() {
    const organizationId = await this.admin();
    const roles = await this.db.getRepository(WorkspaceRole).find({ where: { organizationId }, order: { name: 'ASC' } });
    const members = await this.db.getRepository(OrganizationUser).find({ where: { organizationId }, select: ['id', 'role', 'customRoleId'] });
    const count = (role: string) => members.filter(m => m.role === role).length;
    return { roles: [
      { id: null, value: 'Admin', name: 'Admin', description: 'Full workspace administration.', system: true, members: count('Admin'), access: null },
      { id: null, value: 'Member', name: 'Member', description: 'Existing standard workspace access.', system: true, members: count('Member'), access: null },
      ...roles.map(r => ({ id: r.id, value: 'custom:' + r.id, name: r.name, description: r.description, system: false, members: count('custom:' + r.id), access: r.access })),
    ] };
  }

  async save(dto: SaveRoleDto, id?: number) {
    const organizationId = await this.admin();
    const name = dto.name.trim();
    if (!name || /^(admin|member)$/i.test(name)) throw new BadRequestException('Choose a distinct custom role name.');
    const access = validateAccess(dto.access);
    if (!access) throw new BadRequestException('Invalid access levels or missing required module access.');
    const repo = this.db.getRepository(WorkspaceRole);
    const existing = id === undefined ? null : await repo.findOne({ where: { id, organizationId } });
    if (id !== undefined && !existing) throw new NotFoundException('Role not found.');
    try {
      const role = await repo.save(repo.create({ ...existing, organizationId, name, description: dto.description?.trim() ?? '', access }));
      return { id: role.id, message: id === undefined ? 'Role created.' : 'Role updated.' };
    } catch (error) {
      if ((error as { code?: string }).code === '23505') throw new ConflictException('A role with this name already exists.');
      throw error;
    }
  }

  async remove(id: number) {
    const organizationId = await this.admin();
    const repo = this.db.getRepository(WorkspaceRole);
    if (await this.db.getRepository(OrganizationUser).countBy({ organizationId, customRoleId: id })) throw new ConflictException('Reassign all members before deleting this role.');
    try {
      const result = await repo.delete({ id, organizationId });
      if (!result.affected) throw new NotFoundException('Role not found.');
    } catch (error) {
      if ((error as { code?: string }).code === '23503') throw new ConflictException('Reassign all members before deleting this role.');
      throw error;
    }
    return { message: 'Role deleted.' };
  }
}
