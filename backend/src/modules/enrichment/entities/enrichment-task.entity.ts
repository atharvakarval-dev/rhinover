import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Company } from '../../companies/entities/company.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { EnrichmentStatus } from '../enums/enrichment-status.enum';

@Entity('enrichment_tasks')
@Index('idx_enrichment_tasks_org_status', ['organizationId', 'status'])
@Index('idx_enrichment_tasks_due_at', ['dueAt'])
@Index('idx_enrichment_tasks_company', ['companyId'])
@Index('idx_enrichment_tasks_contact', ['contactId'])
export class EnrichmentTask extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'company_id', type: 'integer', nullable: true })
  companyId: number | null;

  @Column({ name: 'contact_id', type: 'integer', nullable: true })
  contactId: number | null;

  @Column()
  kind: string;

  @Column({
    type: 'enum',
    enum: EnrichmentStatus,
    default: EnrichmentStatus.PENDING,
  })
  status: EnrichmentStatus;

  @Column({ type: 'int', default: 0 })
  attempts: number;

  @Column({ type: 'int', default: 0 })
  priority: number;

  @Column({ name: 'leased_until', type: 'timestamptz', nullable: true })
  leasedUntil: Date | null;

  @Column({ name: 'started_at', type: 'timestamptz', nullable: true })
  startedAt: Date | null;

  @Column({ name: 'finished_at', type: 'timestamptz', nullable: true })
  finishedAt: Date | null;

  @Column({ name: 'due_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  dueAt: Date;

  @Column({ name: 'error_message', type: 'text', nullable: true })
  errorMessage: string | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata: Record<string, any> | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Company, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'company_id' })
  company: Company | null;

  @ManyToOne(() => Contact, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;
}
