import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

@Entity('contact_briefs')
@Index('idx_contact_briefs_org_lead', ['organizationId', 'leadId'])
@Index('idx_contact_briefs_org_contact', ['organizationId', 'contactId'])
export class ContactBrief extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ type: 'text' })
  summary: string;

  @Column({ name: 'company_overview', type: 'text', nullable: true })
  companyOverview: string | null;

  @Column({ name: 'talking_points', type: 'jsonb', default: () => "'[]'" })
  talkingPoints: string[];

  @Column({ name: 'pain_points', type: 'jsonb', default: () => "'[]'" })
  painPoints: string[];

  @Column({ name: 'recent_interactions', type: 'text', nullable: true })
  recentInteractions: string | null;

  @Column({ name: 'recommended_action', type: 'text', nullable: true })
  recommendedAction: string | null;

  @Column({ name: 'generated_by_model', length: 64, default: 'agent-core' })
  generatedByModel: string;
}
