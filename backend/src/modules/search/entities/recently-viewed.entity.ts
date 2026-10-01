import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';

@Entity('recently_viewed_records')
@Index(
  'uq_recent_record_user',
  ['organizationId', 'userId', 'objectType', 'recordId'],
  { unique: true },
)
@Index('idx_recent_user_accessed', ['organizationId', 'userId', 'accessedAt'])
export class RecentlyViewedRecord extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'object_type', length: 30 })
  objectType: string;

  @Column({ name: 'record_id' })
  recordId: number;

  @Column({ name: 'accessed_at', type: 'timestamp' })
  accessedAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_recent_views_organization',
  })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_recent_views_user',
  })
  user: User;
}
