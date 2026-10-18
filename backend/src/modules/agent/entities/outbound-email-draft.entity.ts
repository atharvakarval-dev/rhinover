import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum DraftStatus {
  PENDING_APPROVAL = 'pending_approval',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  SENT = 'sent',
  FAILED = 'failed',
}

@Entity('outbound_email_drafts')
@Index('idx_outbound_drafts_org_status', ['organizationId', 'status'])
@Index('idx_outbound_drafts_prospect', ['prospectId', 'stepNumber'])
export class OutboundEmailDraft extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'campaign_id', type: 'int' })
  campaignId: number;

  @Column({ name: 'prospect_id', type: 'int' })
  prospectId: number;

  @Column({ name: 'step_number', type: 'int', default: 1 })
  stepNumber: number;

  @Column({ length: 512 })
  subject: string;

  @Column({ type: 'text' })
  body: string;

  @Column({ type: 'varchar', length: 64, default: 'AIDA' })
  framework: string;

  @Column({
    type: 'varchar',
    length: 32,
    default: DraftStatus.PENDING_APPROVAL,
  })
  status: DraftStatus;

  @Column({ name: 'scheduled_for', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  scheduledFor: Date;

  @Column({ name: 'sent_at', type: 'timestamptz', nullable: true })
  sentAt: Date | null;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;
}
