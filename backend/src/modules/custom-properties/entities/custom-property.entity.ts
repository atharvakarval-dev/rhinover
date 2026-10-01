import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import {
  CustomPropertyFieldType,
  CustomPropertyObjectType,
} from '../custom-property.enums';

@Entity('custom_properties')
@Index(
  'uq_custom_properties_org_object_key',
  ['organizationId', 'objectType', 'key'],
  { unique: true },
)
@Index('idx_custom_properties_org_group', ['organizationId', 'groupId'])
export class CustomProperty extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'object_type', type: 'varchar', length: 32 })
  objectType: CustomPropertyObjectType;

  @Column({ length: 80 })
  key: string;

  @Column({ length: 120 })
  label: string;

  @Column({ name: 'field_type', type: 'varchar', length: 32 })
  fieldType: CustomPropertyFieldType;

  @Column({ name: 'group_id', type: 'integer', nullable: true })
  groupId: number | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  options: string[];

  @Column({ type: 'jsonb', default: () => "'{}'" })
  validation: Record<string, unknown>;

  @Column({ default: false })
  required: boolean;

  @Column({ default: false })
  unique: boolean;

  @Column({ default: 0 })
  position: number;
}
