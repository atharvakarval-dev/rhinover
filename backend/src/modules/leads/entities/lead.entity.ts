import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { Deal } from '../../deals/entities/deal.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { Company } from '../../companies/entities/company.entity';
import { LeadStatus, LeadTemperature } from '../enums/lead-status.enum';

@Entity('leads')
@Index('idx_leads_organization_id', ['organizationId'])
@Index('idx_leads_organization_id_status', ['organizationId', 'status'])
@Index('idx_leads_owner_id', ['ownerId'])
export class Lead extends BaseEntity {
  @Expose()
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Expose()
  @Column({ name: 'first_name', nullable: true })
  firstName: string;

  @Expose()
  @Column({ name: 'last_name', nullable: true })
  lastName: string;

  @Expose()
  @Column({ name: 'lead_name' })
  leadName: string;

  @Expose()
  @Column({ nullable: true })
  email: string;

  @Expose()
  @Column({ nullable: true })
  phone: string;

  @Expose()
  @Column({ name: 'job_title', nullable: true })
  jobTitle: string;

  @Expose()
  @Column({ name: 'company_name', nullable: true })
  companyName: string;

  @Expose()
  @Column({ nullable: true })
  website: string;

  @Expose()
  @Column({ nullable: true })
  industry: string;

  @Expose()
  @Column({ nullable: true })
  territory: string;

  @Expose()
  @Column({ nullable: true })
  country: string;

  @Expose()
  @Column({ nullable: true })
  city: string;

  @Expose()
  @Column({ nullable: true })
  source: string;

  @Expose()
  @Column({ name: 'facebook_lead_id', type: 'varchar', length: 128, nullable: true })
  facebookLeadId: string | null;

  @Expose()
  @Column({ name: 'facebook_form_id', type: 'varchar', length: 128, nullable: true })
  facebookFormId: string | null;

  @Expose()
  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Expose()
  @Column({ name: 'lead_score', type: 'int', default: 0 })
  leadScore: number;

  @Expose()
  @Column({
    name: 'lead_temperature',
    type: 'enum',
    enum: LeadTemperature,
    default: LeadTemperature.WARM,
  })
  leadTemperature: LeadTemperature;

  @Expose()
  @Column({ name: 'annual_revenue', nullable: true })
  annualRevenue: string;

  @Expose()
  @Column({ name: 'no_of_employees', nullable: true })
  noOfEmployees: string;

  @Expose()
  @Column({ name: 'converted', default: false })
  converted: boolean;

  @Expose()
  @Column({ name: 'converted_at', type: 'timestamp', nullable: true })
  convertedAt: Date | null;

  @Expose()
  @Column({ name: 'converted_deal_id', type: 'int', nullable: true })
  convertedDealId: number | null;

  @Expose()
  @Column({ name: 'converted_contact_id', type: 'int', nullable: true })
  convertedContactId: number | null;

  @Expose()
  @Column({ name: 'converted_company_id', type: 'int', nullable: true })
  convertedCompanyId: number | null;

  @Expose()
  @Column({ name: 'lost_reason', nullable: true })
  lostReason: string;

  @Expose()
  @Column({ name: 'lost_notes', type: 'text', nullable: true })
  lostNotes: string;

  @Expose()
  @Column({ name: 'sla_policy_id', type: 'int', nullable: true })
  slaPolicyId: number | null;

  @Expose()
  @Column({ name: 'sla_status', type: 'varchar', length: 20, default: 'NOT_APPLICABLE' })
  slaStatus: string;

  @Expose()
  @Column({ name: 'sla_due_at', type: 'timestamptz', nullable: true })
  slaDueAt: Date | null;

  @Expose()
  @Column({ name: 'first_response_at', type: 'timestamptz', nullable: true })
  firstResponseAt: Date | null;

  @Expose()
  @Column({ name: 'sla_breached_at', type: 'timestamptz', nullable: true })
  slaBreachedAt: Date | null;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'owner_id', type: 'int', nullable: true })
  ownerId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  @Expose()
  owner: User;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'converted_deal_id' })
  convertedDeal: Deal | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'converted_contact_id' })
  convertedContact: Contact | null;

  @ManyToOne(() => Company, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'converted_company_id' })
  convertedCompany: Company | null;
}
