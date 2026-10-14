import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CustomPropertyObjectType } from '../custom-property.enums';

export abstract class CustomPropertyRecordValue extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'object_type', type: 'varchar', length: 32 })
  objectType: CustomPropertyObjectType;

  @Column({ name: 'record_id' })
  recordId: number;

  @Column({ name: 'property_id' })
  propertyId: number;

  @Column({ type: 'jsonb' })
  value: unknown;

  @Column({ name: 'value_text', type: 'text', nullable: true })
  valueText: string | null;

  @Column({
    name: 'value_number',
    type: 'numeric',
    precision: 20,
    scale: 6,
    nullable: true,
  })
  valueNumber: number | null;

  @Column({ name: 'value_date', type: 'date', nullable: true })
  valueDate: Date | null;

  @Column({ name: 'value_datetime', type: 'timestamptz', nullable: true })
  valueDateTime: Date | null;

  @Column({ name: 'value_boolean', type: 'boolean', nullable: true })
  valueBoolean: boolean | null;

  @Column({ name: 'value_json', type: 'jsonb', nullable: true })
  valueJson: unknown;
}

@Entity('custom_property_contact_values')
@Index(
  'uq_custom_property_contact_value_record_property',
  ['organizationId', 'recordId', 'propertyId'],
  { unique: true },
)
export class CustomPropertyContactValue extends CustomPropertyRecordValue {}

@Entity('custom_property_company_values')
@Index(
  'uq_custom_property_company_value_record_property',
  ['organizationId', 'recordId', 'propertyId'],
  { unique: true },
)
export class CustomPropertyCompanyValue extends CustomPropertyRecordValue {}

@Entity('custom_property_deal_values')
@Index(
  'uq_custom_property_deal_value_record_property',
  ['organizationId', 'recordId', 'propertyId'],
  { unique: true },
)
export class CustomPropertyDealValue extends CustomPropertyRecordValue {}

@Entity('custom_property_lead_values')
@Index(
  'uq_custom_property_lead_value_record_property',
  ['organizationId', 'recordId', 'propertyId'],
  { unique: true },
)
export class CustomPropertyLeadValue extends CustomPropertyRecordValue {}
