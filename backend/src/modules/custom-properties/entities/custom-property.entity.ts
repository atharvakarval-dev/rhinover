import { Expose } from 'class-transformer';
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
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'object_type', type: 'varchar', length: 32 })
  objectType: CustomPropertyObjectType;

  @Expose()
  @Column({ length: 80 })
  key: string;

  @Expose()
  @Column({ length: 120 })
  label: string;

  @Expose()
  @Column({ name: 'field_type', type: 'varchar', length: 32 })
  fieldType: CustomPropertyFieldType;

  @Expose()
  @Column({ name: 'group_id', type: 'integer', nullable: true })
  groupId: number | null;

  @Expose()
  @Column({ type: 'jsonb', default: () => "'[]'" })
  options: string[];

  @Expose()
  @Column({ type: 'jsonb', default: () => "'{}'" })
  validation: Record<string, unknown>;

  @Expose()
  @Column({ default: false })
  required: boolean;

  @Expose()
  @Column({ default: false })
  unique: boolean;

  @Expose()
  @Column({ default: 0 })
  position: number;
}
