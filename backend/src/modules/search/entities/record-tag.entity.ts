import { Column, Entity, Index, JoinColumn, ManyToOne } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('record_tags')
@Index(
  'uq_record_tags_org_record_tag',
  ['organizationId', 'objectType', 'recordId', 'tag'],
  { unique: true },
)
@Index('idx_record_tags_org_tag', ['organizationId', 'tag'])
export class RecordTag extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'object_type', length: 30 })
  objectType: string;

  @Column({ name: 'record_id' })
  recordId: number;

  @Column({ length: 50 })
  tag: string;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_record_tags_organization',
  })
  organization: Organization;
}
