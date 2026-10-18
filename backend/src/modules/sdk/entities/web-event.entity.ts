import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Lead } from '../../leads/entities/lead.entity';

@Entity('web_events')
@Index('idx_web_events_org_visitor', ['organizationId', 'visitorId'])
@Index('idx_web_events_org_lead', ['organizationId', 'leadId'])
@Index('idx_web_events_org_occurred', ['organizationId', 'occurredAt'])
@Index('idx_web_events_occurred_at', ['occurredAt'])
export class WebEvent extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'visitor_id', length: 64 })
  visitorId: string;

  @Column({ name: 'session_id', type: 'varchar', length: 64, nullable: true })
  sessionId: string | null;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'event_type', type: 'varchar', length: 32 })
  eventType: string; // 'page_view' | 'dwell_time' | 'click' | 'form_submit' | 'custom'

  @Column({ name: 'url', type: 'varchar', length: 1024, nullable: true })
  url: string | null;

  @Column({ name: 'path', type: 'varchar', length: 512 })
  path: string;

  @Column({ name: 'title', type: 'varchar', length: 256, nullable: true })
  title: string | null;

  @Column({ name: 'referrer', type: 'varchar', length: 512, nullable: true })
  referrer: string | null;

  @Column({ name: 'utm_source', type: 'varchar', length: 128, nullable: true })
  utmSource: string | null;

  @Column({ name: 'utm_medium', type: 'varchar', length: 128, nullable: true })
  utmMedium: string | null;

  @Column({ name: 'utm_campaign', type: 'varchar', length: 128, nullable: true })
  utmCampaign: string | null;

  @Column({ name: 'utm_term', type: 'varchar', length: 128, nullable: true })
  utmTerm: string | null;

  @Column({ name: 'utm_content', type: 'varchar', length: 128, nullable: true })
  utmContent: string | null;

  @Column({ name: 'dwell_time_ms', type: 'int', default: 0 })
  dwellTimeMs: number;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @Column({ name: 'occurred_at', type: 'timestamptz' })
  occurredAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead | null;
}
