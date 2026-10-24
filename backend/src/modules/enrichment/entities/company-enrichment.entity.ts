import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Company } from '../../companies/entities/company.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('company_enrichments')
@Index('idx_company_enrichments_org_company', ['organizationId', 'companyId'], { unique: true })
export class CompanyEnrichment extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'company_id' })
  companyId: number;

  @Column({ default: 'automated' })
  source: string;

  @Column({ type: 'jsonb', nullable: true })
  raw: Record<string, any>;

  @Column({ name: 'fetched_at', type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  fetchedAt: Date;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => Company, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'company_id' })
  company: Company;
}
