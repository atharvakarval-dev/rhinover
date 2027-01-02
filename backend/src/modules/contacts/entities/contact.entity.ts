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
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { DealContact } from 'src/modules/deals/entities/deal-contact.entity';
import { Company } from 'src/modules/companies/entities/company.entity';
import { EnrichmentStatus } from '../../enrichment/enums/enrichment-status.enum';

@Entity('contacts')
@Index('idx_contacts_organization_id', ['organizationId'])
@Index('idx_contacts_organization_id_email', ['organizationId', 'email'], {
  unique: true,
})
@Index('idx_contacts_owner_id', ['ownerId'])
export class Contact extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'first_name' })
  @Expose()
  firstName: string;

  @Column({ name: 'last_name', nullable: true })
  @Expose()
  lastName: string;

  @Column()
  @Expose()
  email: string;

  @Column({ name: 'contact_number', nullable: true })
  @Expose()
  contactNumber: string;

  @Column({ name: 'job_title', nullable: true })
  jobTitle: string;

  @Column({ nullable: true })
  department: string;

  @Column({ name: 'company_name', nullable: true })
  companyName: string;

  // Avatar & Social & Enrichment
  @Column({ name: 'image_url', nullable: true })
  imageUrl: string;

  @Column({ name: 'linkedin_url', nullable: true })
  linkedinUrl: string;

  @Column({ name: 'twitter_url', nullable: true })
  twitterUrl: string;

  @Column({ name: 'github_url', nullable: true })
  githubUrl: string;

  @Column({ nullable: true })
  seniority: string;

  @Column({ name: 'job_function', nullable: true })
  function: string;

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

  // Lead Management
  @Column({ name: 'contact_status', nullable: true })
  contactStatus: string;

  @Column({ name: 'nurture_reason', nullable: true })
  nurtureReason: string;

  @Column({ name: 're_engagement_date', type: 'date', nullable: true })
  reEngagementDate: Date;

  @Column({ name: 'disqualification_reason', nullable: true })
  disqualificationReason: string;

  @Column({ name: 'disqualification_notes', type: 'text', nullable: true })
  disqualificationNotes: string;

  // Attribution
  @Column({ name: 'original_source', nullable: true })
  originalSource: string;

  @Column({ name: 'original_source_detail', nullable: true })
  originalSourceDetail: string;

  @Column({ name: 'latest_source', nullable: true })
  latestSource: string;

  @Column({ name: 'latest_source_detail', nullable: true })
  latestSourceDetail: string;

  @Column({ name: 'first_touch_campaign', nullable: true })
  firstTouchCampaign: string;

  @Column({ name: 'latest_touch_campaign', nullable: true })
  latestTouchCampaign: string;

  // Activity Rollups
  @Column({
    name: 'last_marketing_activity_date',
    type: 'timestamp',
    nullable: true,
  })
  lastMarketingActivityDate: Date;

  @Column({ name: 'last_marketing_activity_type', nullable: true })
  lastMarketingActivityType: string;

  @Column({ name: 'marketing_touch_count', type: 'int', default: 0 })
  marketingTouchCount: number;

  @Column({
    name: 'last_sales_activity_date',
    type: 'timestamp',
    nullable: true,
  })
  lastSalesActivityDate: Date;

  @Column({ name: 'next_activity_date', type: 'timestamp', nullable: true })
  nextActivityDate: Date;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  country: string;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id' })
  ownerId: number;

  @Column({ name: 'company_id', type: 'integer', nullable: true })
  companyId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @ManyToOne(() => Company, (company) => company.contacts, {
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'company_id' })
  company: Company | null;

  @OneToMany(() => DealContact, (dealContact) => dealContact.contact)
  dealContacts: DealContact[];
}
