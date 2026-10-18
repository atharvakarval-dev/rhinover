import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum ProspectStatus {
  DISCOVERED = 'discovered',
  PROFILED = 'profiled',
  QUEUED = 'queued',
  SENT = 'sent',
  REPLIED = 'replied',
  INTERESTED = 'interested',
  UNSUBSCRIBED = 'unsubscribed',
  CONVERTED = 'converted',
}

@Entity('outbound_prospects')
@Index('idx_outbound_prospects_campaign', ['campaignId', 'status'])
@Index('idx_outbound_prospects_org', ['organizationId', 'email'])
export class OutboundProspect extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'campaign_id', type: 'int' })
  campaignId: number;

  @Column({ name: 'company_name', length: 255 })
  companyName: string;

  @Column({ type: 'varchar', length: 512, nullable: true })
  website: string | null;

  @Column({ name: 'contact_name', length: 255 })
  contactName: string;

  @Column({ length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 64, nullable: true })
  phone: string | null;

  @Column({ name: 'job_title', type: 'varchar', length: 128, nullable: true })
  jobTitle: string | null;

  @Column({ type: 'varchar', length: 128, nullable: true })
  city: string | null;

  @Column({
    type: 'varchar',
    length: 32,
    default: ProspectStatus.DISCOVERED,
  })
  status: ProspectStatus;

  @Column({ name: 'profile_signals', type: 'jsonb', nullable: true })
  profileSignals: Record<string, any> | null;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ name: 'last_emailed_at', type: 'timestamptz', nullable: true })
  lastEmailedAt: Date | null;

  @Column({ name: 'last_replied_at', type: 'timestamptz', nullable: true })
  lastRepliedAt: Date | null;
}
