import {
  Entity,
  Column,
  Index,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Organization } from '../../organizations/entities/organization.entity';

export type SubscriptionPlan = 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
export type BillingCycle = 'MONTHLY' | 'YEARLY';
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';

@Entity('crm_subscriptions')
@Index('idx_subscriptions_org_id', ['organizationId'])
export class Subscription {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'organization_id', unique: true })
  organizationId: number;

  @Column({ type: 'varchar', length: 32, default: 'FREE' })
  plan: SubscriptionPlan;

  @Column({ name: 'billing_cycle', type: 'varchar', length: 16, default: 'MONTHLY' })
  billingCycle: BillingCycle;

  @Column({ type: 'varchar', length: 32, default: 'ACTIVE' })
  status: SubscriptionStatus;

  @Column({ name: 'amount_rupees', type: 'varchar', length: 32, default: '0.00' })
  amountRupees: string;

  @Column({ name: 'amount_paise', type: 'bigint', default: 0 })
  amountPaise: number;

  @Column({ name: 'max_users', type: 'int', default: 1 })
  maxUsers: number;

  @Column({ name: 'max_pipelines', type: 'int', default: 1 })
  maxPipelines: number;

  @Column({ type: 'jsonb', default: {} })
  features: Record<string, boolean>;

  @Column({ name: 'start_date', type: 'timestamptz', nullable: true })
  startDate: Date | null;

  @Column({ name: 'end_date', type: 'timestamptz', nullable: true })
  endDate: Date | null;

  @Column({ name: 'last_payment_utr', type: 'varchar', length: 64, nullable: true })
  lastPaymentUtr: string | null;

  @Column({ name: 'last_order_id', type: 'varchar', length: 128, nullable: true })
  lastOrderId: string | null;

  @Column({ name: 'last_payment_id', type: 'varchar', length: 128, nullable: true })
  lastPaymentId: string | null;

  @OneToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;
}
