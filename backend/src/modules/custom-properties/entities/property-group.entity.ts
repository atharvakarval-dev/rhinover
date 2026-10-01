import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('custom_property_groups')
@Index('uq_custom_property_groups_org_name', ['organizationId', 'name'], {
  unique: true,
})
export class PropertyGroup extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 120 })
  name: string;

  @Column({ default: 0 })
  position: number;
}
