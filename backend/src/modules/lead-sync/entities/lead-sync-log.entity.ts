import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Lead } from '../../leads/entities/lead.entity';

export enum LeadSyncStatus {
  SUCCESS = 'success',
  DUPLICATE = 'duplicate',
  FAILED = 'failed',
}

@Entity('crm_lead_sync_logs')
@Index('idx_lead_sync_logs_org', ['organizationId'])
@Index('idx_lead_sync_logs_status', ['organizationId', 'status'])
export class LeadSyncLog extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ default: 'Facebook', length: 64 })
  source: string;

  @Column({ name: 'leadgen_id', type: 'varchar', nullable: true, length: 128 })
  leadgenId: string | null;

  @Column({ name: 'form_id', type: 'varchar', nullable: true, length: 128 })
  formId: string | null;

  @Column({ type: 'jsonb', nullable: true })
  payload: Record<string, any>;

  @Column({
    type: 'varchar',
    length: 32,
    default: LeadSyncStatus.SUCCESS,
  })
  status: LeadSyncStatus;

  @Column({ name: 'error_reason', type: 'text', nullable: true })
  errorReason: string | null;

  @Column({ name: 'retry_count', type: 'int', default: 0 })
  retryCount: number;

  @Column({ name: 'created_lead_id', type: 'int', nullable: true })
  createdLeadId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'created_lead_id' })
  createdLead: Lead | null;
}
