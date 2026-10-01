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
import { Company } from 'src/modules/companies/entities/company.entity';
import { Pipeline } from 'src/modules/pipelines/entities/pipeline.entity';
import { Stage } from 'src/modules/pipelines/entities/stage.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { DealCompany } from './deal-company.entity';
import { DealContact } from './deal-contact.entity';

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
export class Deal extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column()
  name: string;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'pipeline_id' })
  pipelineId: number;

  @Column({ name: 'stage_id' })
  stageId: number;

  @Column({ name: 'owner_id', nullable: true })
  ownerId: number;

  @Column({ nullable: true })
  currency: string;

  @Column({ type: 'decimal', precision: 19, scale: 2, nullable: true })
  amount: number;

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
  @Column({ name: 'primary_use_case', nullable: true })
  primaryUseCase: string;

  @Column({ name: 'pain_desired_outcome', type: 'text', nullable: true })
  painDesiredOutcome: string;

  @Column({ nullable: true })
  urgency: string;

  @Column({ name: 'decision_maker_access', default: false })
  decisionMakerAccess: boolean;

  @Column({ name: 'budget_strategic_value', nullable: true })
  budgetStrategicValue: string;

  @Column({ name: 'partnership_capacity', nullable: true })
  partnershipCapacity: string;

  // Technical / Contract
  @Column({ name: 'technical_requirements', type: 'text', nullable: true })
  technicalRequirements: string;

  @Column({ name: 'engagement_type', nullable: true })
  engagementType: string;

  @Column({ name: 'proposal_date', type: 'date', nullable: true })
  proposalDate: Date;

  @Column({ name: 'contract_date', type: 'date', nullable: true })
  contractDate: Date;

  @Column({ name: 'closed_lost_reason', nullable: true })
  closedLostReason: string;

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
}
