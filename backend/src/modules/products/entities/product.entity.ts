import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';

@Entity('products')
@Index('idx_products_org_id', ['organizationId'])
@Index('idx_products_sku', ['organizationId', 'sku'])
@Index('idx_products_is_active', ['organizationId', 'isActive'])
export class Product extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column()
  name: string;

  @Column()
  sku: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 19,
    scale: 2,
    default: 0,
  })
  unitPrice: number;

  @Column({ default: 'USD' })
  currency: string;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;

  @Column({ nullable: true })
  category: string;

  @Column({
    name: 'tax_rate',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  taxRate: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_by' })
  creator: User;
}
