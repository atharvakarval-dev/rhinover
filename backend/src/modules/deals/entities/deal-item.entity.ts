import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Deal } from './deal.entity';
import { Product } from '../../products/entities/product.entity';

@Entity('deal_items')
@Index('idx_deal_items_deal_id', ['dealId'])
export class DealItem extends BaseEntity {
  @Column({ name: 'deal_id' })
  dealId: number;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1 })
  quantity: number;

  @Column({
    name: 'unit_price',
    type: 'decimal',
    precision: 19,
    scale: 2,
    default: 0,
  })
  unitPrice: number;

  @Column({
    name: 'discount_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  discountPercentage: number;

  @Column({
    name: 'tax_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  taxPercentage: number;

  @Column({
    type: 'decimal',
    precision: 19,
    scale: 2,
    default: 0,
  })
  amount: number;

  @Column({ name: 'product_id', nullable: true })
  productId: number;

  @ManyToOne(() => Deal, (deal) => deal.dealItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'deal_id' })
  deal: Deal;

  @ManyToOne(() => Product, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
