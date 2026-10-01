import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { TrackableType } from '../enums/trackable-type.enum';

@Entity('activity_follows')
@Unique('uq_activity_follows_org_user_record', [
  'organizationId',
  'userId',
  'trackableType',
  'trackableId',
])
@Index('idx_activity_follows_org_record', [
  'organizationId',
  'trackableType',
  'trackableId',
])
export class ActivityFollow extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'trackable_type', type: 'varchar', length: 32 })
  trackableType: TrackableType;

  @Column({ name: 'trackable_id' })
  trackableId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_activity_follows_organization',
  })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_activity_follows_user',
  })
  user: User;
}
