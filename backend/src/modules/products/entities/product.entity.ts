import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Expose } from 'class-transformer';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';

@Entity('products')
@Index('idx_products_org_id', ['organizationId'])
@Index('idx_products_sku', ['organizationId', 'sku'])
@Index('idx_products_is_active', ['organizationId', 'isActive'])
export class Product extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column()
  name: string;

  @Expose()
  @Column()
  sku: string;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string;

  @Expose()
  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 19,
    scale: 2,
    default: 0,
  })
  unitPrice: number;

  @Expose()
  @Column({ default: 'USD' })
  currency: string;

  @Expose()
  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Expose()
  @Column({ nullable: true })
  category: string;

  @Expose()
  @Column({
    name: 'tax_rate',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  taxRate: number;

  @Expose()
  @Column({ name: 'erpnext_item_code', type: 'varchar', length: 140, nullable: true })
  erpnextItemCode: string | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Expose()
  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;
}
