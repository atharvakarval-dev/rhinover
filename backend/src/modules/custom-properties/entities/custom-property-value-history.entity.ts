import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomPropertyObjectType } from '../custom-property.enums';

@Entity('custom_property_value_history')
@Index('idx_custom_property_value_history_org_property', [
  'organizationId',
  'propertyId',
  'id',
])
export class CustomPropertyValueHistory extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'object_type', type: 'varchar', length: 32 })
  objectType: CustomPropertyObjectType;

  @Column({ name: 'contact_id', type: 'integer', nullable: true })
  contactId: number | null;

  @Column({ name: 'company_id', type: 'integer', nullable: true })
  companyId: number | null;

  @Column({ name: 'deal_id', type: 'integer', nullable: true })
  dealId: number | null;

  @Column({ name: 'lead_id', type: 'integer', nullable: true })
  leadId: number | null;

  @Column({ name: 'property_id' })
  propertyId: number;

  @Column({ name: 'old_value', type: 'jsonb', nullable: true })
  oldValue: unknown;

  @Column({ name: 'new_value', type: 'jsonb', nullable: true })
  newValue: unknown;

  @Column({ length: 20, default: 'ui' })
  source: string;
}
