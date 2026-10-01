import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { AssociationObjectType } from '../association-object-type.enum';

@Entity('record_associations')
@Unique('uq_record_associations_org_pair', [
  'organizationId',
  'recordType',
  'recordId',
  'associatedType',
  'associatedId',
])
@Index('idx_record_associations_source', [
  'organizationId',
  'recordType',
  'recordId',
])
@Index('idx_record_associations_target', [
  'organizationId',
  'associatedType',
  'associatedId',
])
export class RecordAssociation extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'record_type', type: 'enum', enum: AssociationObjectType })
  recordType: AssociationObjectType;

  @Column({ name: 'record_id', type: 'int' })
  recordId: number;

  @Column({
    name: 'associated_type',
    type: 'enum',
    enum: AssociationObjectType,
  })
  associatedType: AssociationObjectType;

  @Column({ name: 'associated_id', type: 'int' })
  associatedId: number;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, unknown> | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'fk_record_associations_organization',
  })
  organization: Organization;
}
