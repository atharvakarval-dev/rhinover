import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { DealCompany } from 'src/modules/deals/entities/deal-company.entity';
import { Contact } from 'src/modules/contacts/entities/contact.entity';
import { EnrichmentStatus } from '../../enrichment/enums/enrichment-status.enum';

@Entity('companies')
@Index('idx_companies_organization_id', ['organizationId'])
@Index('idx_companies_organization_id_name', ['organizationId', 'name'])
@Index('idx_companies_owner_id', ['ownerId'])
export class Company extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column()
  @Expose()
  name: string;

  @Column()
  @Expose()
  domain: string;

  @Column({ nullable: true })
  industry: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  country: string;

  // Firmographic & Segmentation
  @Column({ name: 'employee_size', nullable: true })
  employeeSize: string;

  @Column({ name: 'target_segment', nullable: true })
  targetSegment: string;

  @Column({ name: 'account_tier', nullable: true })
  accountTier: string;

  // Strategy
  @Column({ name: 'account_status', nullable: true })
  accountStatus: string;

  @Column({ name: 'strategic_logo', default: false })
  strategicLogo: boolean;

  // Branding & Enrichment
  @Column({ name: 'icon_url', nullable: true })
  iconUrl: string;

  @Column({ name: 'icon_dark_url', nullable: true })
  iconDarkUrl: string;

  @Column({ name: 'icon_tone', nullable: true })
  iconTone: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ name: 'linkedin_url', nullable: true })
  linkedinUrl: string;

  @Column({ name: 'twitter_url', nullable: true })
  twitterUrl: string;

  @Column({ name: 'github_url', nullable: true })
  githubUrl: string;

  @Column({
    name: 'enrichment_status',
    type: 'enum',
    enum: EnrichmentStatus,
    default: EnrichmentStatus.PENDING,
  })
  enrichmentStatus: EnrichmentStatus;

  @Column({ name: 'enriched_at', type: 'timestamptz', nullable: true })
  enrichedAt: Date | null;

  @Column({ name: 'enrichment_error', type: 'text', nullable: true })
  enrichmentError: string | null;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id' })
  ownerId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => DealCompany, (dealCompany) => dealCompany.company)
  dealCompanies: DealCompany[];

  @OneToMany(() => Contact, (contact) => contact.company)
  contacts: Contact[];
}
