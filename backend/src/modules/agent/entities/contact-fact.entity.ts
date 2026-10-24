import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';

export enum FactStatus {
  PENDING = 'pending',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
}

export enum EvidenceTier {
  STRONG = 'strong',
  MODERATE = 'moderate',
  WEAK = 'weak',
}

@Entity('contact_facts')
@Index('idx_contact_facts_org_lead', ['organizationId', 'leadId'])
@Index('idx_contact_facts_org_contact', ['organizationId', 'contactId'])
@Index('idx_contact_facts_status', ['organizationId', 'status'])
export class ContactFact extends BaseEntity {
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

  @Column({ length: 64 })
  field: string;

  @Column({ type: 'text' })
  value: string;

  @Column({ length: 128 })
  source: string;

  @Column({ name: 'source_url', type: 'text', nullable: true })
  sourceUrl: string | null;

  @Column({
    name: 'evidence_tier',
    type: 'varchar',
    length: 20,
    default: EvidenceTier.MODERATE,
  })
  evidenceTier: EvidenceTier;

  @Column({
    type: 'varchar',
    length: 20,
    default: FactStatus.PENDING,
  })
  status: FactStatus;

  @Column({ name: 'decided_by_user_id', type: 'int', nullable: true })
  decidedByUserId: number | null;

  @Column({ name: 'decided_at', type: 'timestamptz', nullable: true })
  decidedAt: Date | null;
}
