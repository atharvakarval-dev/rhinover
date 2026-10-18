import { Entity, Column, Index, ManyToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Lead } from '../../leads/entities/lead.entity';

@Entity('web_visitors')
@Index('idx_web_visitors_org_visitor', ['organizationId', 'visitorId'], { unique: true })
@Index('idx_web_visitors_lead_id', ['leadId'])
export class WebVisitor extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'visitor_id', length: 64 })
  visitorId: string;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'first_seen_at', type: 'timestamptz' })
  firstSeenAt: Date;

  @Column({ name: 'last_seen_at', type: 'timestamptz' })
  lastSeenAt: Date;

  @Column({ name: 'first_touch', type: 'jsonb', nullable: true })
  firstTouch: Record<string, any> | null;

  @Column({ name: 'last_touch', type: 'jsonb', nullable: true })
  lastTouch: Record<string, any> | null;

  @Column({ name: 'metadata', type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead | null;
}
