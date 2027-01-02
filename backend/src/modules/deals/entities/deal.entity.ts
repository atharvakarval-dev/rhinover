import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Pipeline } from 'src/modules/pipelines/entities/pipeline.entity';
import { Stage } from 'src/modules/pipelines/entities/stage.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { DealCompany } from './deal-company.entity';
import { DealContact } from './deal-contact.entity';
import { DealItem } from './deal-item.entity';

@Entity('deals')
@Index('idx_deals_organization_id', ['organizationId'])
@Index('idx_deals_organization_id_pipeline_id', [
  'organizationId',
  'pipelineId',
])
@Index('idx_deals_organization_id_stage_id', ['organizationId', 'stageId'])
@Index('idx_deals_organization_id_pipeline_id_stage_id', [
  'organizationId',
  'pipelineId',
  'stageId',
])
@Index('idx_deals_organization_id_sla_status', ['organizationId', 'slaStatus'])
@Index('idx_deals_stage_dwell_status', ['organizationId', 'stageDwellStatus'])
export class Deal extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column()
  @Expose()
  name: string;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'pipeline_id' })
  pipelineId: number;

  @Column({ name: 'stage_id' })
  @Expose()
  stageId: number;

  @Column({ name: 'owner_id', nullable: true })
  ownerId: number;

  @Column({ nullable: true })
  @Expose()
  currency: string;

  @Column({ type: 'decimal', precision: 19, scale: 2, nullable: true })
  @Expose()
  amount: number;

  @Column({
    name: 'base_amount',
    type: 'decimal',
    precision: 24,
    scale: 4,
    nullable: true,
  })
  baseAmount: number | null;

  @Column({ name: 'base_currency', type: 'varchar', length: 3, nullable: true })
  baseCurrency: string | null;

  @Column({
    name: 'fx_rate',
    type: 'decimal',
    precision: 18,
    scale: 8,
    nullable: true,
  })
  fxRate: number | null;

  @Column({ name: 'fx_rate_at', type: 'timestamp', nullable: true })
  fxRateAt: Date | null;

  @Column({ type: 'int', nullable: true, default: 100 })
  @Expose()
  probability: number;

  @Column({
    name: 'expected_deal_value',
    type: 'decimal',
    precision: 19,
    scale: 2,
    nullable: true,
  })
  expectedDealValue: number;

  @Column({ name: 'close_date', type: 'date', nullable: true })
  closeDate: Date;

  @Column({ nullable: true })
  type: string;

  @Column({ nullable: true })
  priority: string;

  // Next Steps
  @Column({ name: 'next_step', nullable: true })
  nextStep: string;

  @Column({ name: 'next_step_date', type: 'date', nullable: true })
  nextStepDate: Date;

  // Qualification

  // Technical / Contract

  @Column({ name: 'closed_lost_reason', nullable: true })
  @Expose()
  closedLostReason: string;

  @Column({ name: 'closed_lost_notes', type: 'text', nullable: true })
  closedLostNotes: string;

  // ERPNext Accounting Integration References
  @Column({ name: 'erpnext_customer_id', type: 'varchar', length: 140, nullable: true })
  erpnextCustomerId: string | null;

  @Column({ name: 'erpnext_quotation_id', type: 'varchar', length: 140, nullable: true })
  erpnextQuotationId: string | null;

  @Column({ name: 'erpnext_invoice_id', type: 'varchar', length: 140, nullable: true })
  erpnextInvoiceId: string | null;

  // SLA & Speed-to-Lead Tracking
  @Column({ name: 'sla_policy_id', type: 'int', nullable: true })
  slaPolicyId: number | null;

  @Column({
    name: 'sla_status',
    type: 'varchar',
    length: 20,
    default: 'NOT_APPLICABLE',
  })
  slaStatus: string;

  @Column({ name: 'sla_due_at', type: 'timestamptz', nullable: true })
  slaDueAt: Date | null;

  @Column({ name: 'first_response_at', type: 'timestamptz', nullable: true })
  firstResponseAt: Date | null;

  @Column({ name: 'sla_breached_at', type: 'timestamptz', nullable: true })
  slaBreachedAt: Date | null;

  // Stage Dwell-Time SLA Tracking
  @Column({
    name: 'stage_entered_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  stageEnteredAt: Date;

  @Column({ name: 'stage_dwell_due_at', type: 'timestamptz', nullable: true })
  stageDwellDueAt: Date | null;

  @Column({
    name: 'stage_dwell_status',
    type: 'varchar',
    length: 20,
    default: 'NOT_APPLICABLE',
  })
  stageDwellStatus: string;

  @Column({
    name: 'stage_dwell_breached_at',
    type: 'timestamptz',
    nullable: true,
  })
  stageDwellBreachedAt: Date | null;

  @Column({ type: 'varchar', length: 64, nullable: true })
  source: string | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Pipeline, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'pipeline_id' })
  pipeline: Pipeline;

  @ManyToOne(() => Stage, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'stage_id' })
  stage: Stage;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => DealCompany, (dealCompany) => dealCompany.deal, {
    cascade: true,
  })
  dealCompanies: DealCompany[];

  @OneToMany(() => DealContact, (dealContact) => dealContact.deal, {
    cascade: true,
  })
  dealContacts: DealContact[];

  @OneToMany(() => DealItem, (dealItem) => dealItem.deal, {
    cascade: true,
  })
  dealItems: DealItem[];
}
