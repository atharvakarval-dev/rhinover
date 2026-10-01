import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomPropertyObjectType } from '../custom-property.enums';

@Entity('custom_property_values')
@Index(
  'uq_custom_property_values_org_record_property',
  ['organizationId', 'objectType', 'recordId', 'propertyId'],
  { unique: true },
)
@Index('idx_custom_property_values_org_property', [
  'organizationId',
  'propertyId',
])
@Index('idx_custom_property_values_org_record', [
  'organizationId',
  'objectType',
  'recordId',
])
export class CustomPropertyValue extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'object_type', type: 'varchar', length: 32 })
  objectType: CustomPropertyObjectType;

  @Column({ name: 'record_id' })
  recordId: number;

  @Column({ name: 'property_id' })
  propertyId: number;

  @Column({ type: 'jsonb', nullable: true })
  value: unknown;
}
