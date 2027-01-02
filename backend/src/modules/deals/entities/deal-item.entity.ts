import { Expose } from 'class-transformer';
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
  @Expose()
  @Column({ name: 'deal_id' })
  dealId: number;

  @Expose()
  @Column()
  name: string;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string;

  @Expose()
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 1 })
  quantity: number;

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
  @Column({
    name: 'discount_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  discountPercentage: number;

  @Expose()
  @Column({
    name: 'tax_percentage',
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
  })
  taxPercentage: number;

  @Expose()
  @Column({
    type: 'decimal',
    precision: 19,
    scale: 2,
    default: 0,
  })
  amount: number;

  @Expose()
  @Column({ name: 'product_id', nullable: true })
  productId: number;

  @ManyToOne(() => Deal, (deal) => deal.dealItems, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'deal_id' })
  deal: Deal;

  @ManyToOne(() => Product, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'product_id' })
  product: Product;
}
