import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';

@Entity('saved_views')
@Index('idx_saved_views_org_owner', ['organizationId', 'createdBy'])
export class SavedView extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'object_type', length: 30 })
  objectType: string;

  @Column({ type: 'jsonb', default: {} })
  filters: Record<string, unknown>;

  @Column({ type: 'jsonb', default: [] })
  columns: string[];

  @Column({ type: 'jsonb', default: [] })
  sort: Array<{ field: string; direction: 'ASC' | 'DESC' }>;

  @Column({ length: 20, default: 'private' })
  visibility: 'private' | 'shared';

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;

  @Column({ name: 'is_standard', default: false })
  isStandard: boolean;

  @Column({ name: 'view_type', length: 20, default: 'list' })
  viewType: 'list' | 'kanban';

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_saved_views_organization',
  })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'created_by',
    foreignKeyConstraintName: 'FK_saved_views_user',
  })
  creator: User;
}
