import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { WorkspaceRole } from '../../roles/entities/workspace-role.entity';
import { User } from '../../users/entities/user.entity';
import { Organization } from './organization.entity';
import { OrganizationRole } from '../enums/organization-role.enum';
import { BaseEntity } from 'src/common/entities/base.entity';

@Entity('organizations_users')
@Unique('uq_organizations_users_organization_id_user_id', [
  'organizationId',
  'userId',
])
@Index('idx_organizations_users_organization_id_user_id', [
  'organizationId',
  'userId',
])
@Index('idx_organizations_users_user_id', ['userId'])
export class OrganizationUser extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ default: OrganizationRole.MEMBER })
  role: string;

  @Column({ name: 'custom_role_id', nullable: true, type: 'integer' })
  customRoleId: number | null;

  @ManyToOne(() => WorkspaceRole, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'custom_role_id' })
  customRole: WorkspaceRole | null;

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @ManyToOne(() => User, (user) => user.organizationUsers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(
    () => Organization,
    (organization) => organization.organizationUsers,
    { onDelete: 'CASCADE' },
  )
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
