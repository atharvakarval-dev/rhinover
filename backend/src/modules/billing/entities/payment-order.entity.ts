import {
  Entity,
  Column,
  Index,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';

export type PaymentOrderStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';

@Entity('crm_payment_orders')
@Index('idx_payment_orders_order_id', ['orderId'], { unique: true })
@Index('idx_payment_orders_org_id', ['organizationId'])
export class PaymentOrder {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'order_id', unique: true, length: 128 })
  orderId: string;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'user_id', nullable: true })
  userId: number;

  @Column({ type: 'varchar', length: 32 })
  plan: 'PRO' | 'GROWTH';

  @Column({ name: 'billing_cycle', type: 'varchar', length: 16 })
  billingCycle: 'MONTHLY' | 'YEARLY';

  @Column({ name: 'amount_rupees', type: 'varchar', length: 32 })
  amountRupees: string;

  @Column({ name: 'amount_paise', type: 'bigint' })
  amountPaise: number;

  @Column({ type: 'varchar', length: 8, default: 'INR' })
  currency: string;

  @Column({ type: 'varchar', length: 32, default: 'PENDING' })
  status: PaymentOrderStatus;

  @Column({ type: 'varchar', length: 64, nullable: true })
  utr: string | null;

  @Column({ name: 'youpi_payment_id', type: 'varchar', length: 128, nullable: true })
  youpiPaymentId: string | null;

  @Column({ name: 'upi_uri', type: 'text', nullable: true })
  upiUri: string | null;

  @Column({ name: 'payment_gateway', type: 'varchar', length: 32, default: 'YOUPI_PG' })
  paymentGateway: string;

  @Column({ name: 'raw_payload', type: 'jsonb', nullable: true })
  rawPayload: Record<string, any> | null;

  @Column({ name: 'verified_at', type: 'timestamptz', nullable: true })
  verifiedAt: Date | null;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
