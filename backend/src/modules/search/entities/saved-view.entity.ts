import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('saved_views')
@Index('idx_saved_views_org_owner', ['organizationId', 'createdBy'])
export class SavedView extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 100 })
  name: string;

  @Column({ name: 'object_type', length: 30 })
  objectType: string;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  filters: Record<string, unknown>;

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  columns: string[];

  @Column({ type: 'jsonb', default: () => "'[]'::jsonb" })
  sort: Array<{ field: string; direction: 'ASC' | 'DESC' }>;

  @Column({ length: 20, default: 'private' })
  visibility: 'private' | 'shared';

  @Column({ name: 'is_default', default: false })
  isDefault: boolean;
}
