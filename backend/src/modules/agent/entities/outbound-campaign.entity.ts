import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
}

@Entity('outbound_campaigns')
@Index('idx_outbound_campaigns_org', ['organizationId', 'status'])
export class OutboundCampaign extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 255 })
  name: string;

  @Column({ name: 'target_audience', type: 'text' })
  targetAudience: string;

  @Column({ name: 'value_proposition', type: 'text' })
  valueProposition: string;

  @Column({
    type: 'varchar',
    length: 20,
    default: CampaignStatus.DRAFT,
  })
  status: CampaignStatus;

  @Column({ name: 'require_approval', type: 'boolean', default: true })
  requireApproval: boolean;

  @Column({ name: 'max_daily_sends', type: 'int', default: 30 })
  maxDailySends: number;

  @Column({ name: 'daily_sent_count', type: 'int', default: 0 })
  dailySentCount: number;

  @Column({ name: 'last_sent_at', type: 'timestamptz', nullable: true })
  lastSentAt: Date | null;

  @Column({ name: 'total_prospects', type: 'int', default: 0 })
  totalProspects: number;

  @Column({ name: 'total_sent', type: 'int', default: 0 })
  totalSent: number;

  @Column({ name: 'total_replied', type: 'int', default: 0 })
  totalReplied: number;

  @Column({ name: 'total_interested', type: 'int', default: 0 })
  totalInterested: number;
}
