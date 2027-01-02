import { Expose } from 'class-transformer';
import { Column, Entity, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('custom_property_groups')
@Index('uq_custom_property_groups_org_name', ['organizationId', 'name'], {
  unique: true,
})
export class PropertyGroup extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ length: 120 })
  name: string;

  @Expose()
  @Column({ default: 0 })
  position: number;
}
