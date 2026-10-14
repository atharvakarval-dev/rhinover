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
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'first_name', nullable: true })
  firstName: string;

  @Column({ name: 'last_name', nullable: true })
  lastName: string;

  @Column({ name: 'lead_name' })
  leadName: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  phone: string;

  @Column({ name: 'job_title', nullable: true })
  jobTitle: string;

  @Column({ name: 'company_name', nullable: true })
  companyName: string;

  @Column({ nullable: true })
  website: string;

  @Column({ nullable: true })
  industry: string;

  @Column({ nullable: true })
  territory: string;

  @Column({ nullable: true })
  country: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  source: string;

  @Column({ name: 'facebook_lead_id', type: 'varchar', length: 128, nullable: true })
  facebookLeadId: string | null;

  @Column({ name: 'facebook_form_id', type: 'varchar', length: 128, nullable: true })
  facebookFormId: string | null;

  @Column({
    type: 'enum',
    enum: LeadStatus,
    default: LeadStatus.NEW,
  })
  status: LeadStatus;

  @Column({ name: 'lead_score', type: 'int', default: 0 })
  leadScore: number;

  @Column({
    name: 'lead_temperature',
    type: 'enum',
    enum: LeadTemperature,
    default: LeadTemperature.WARM,
  })
  leadTemperature: LeadTemperature;

  @Column({ name: 'annual_revenue', nullable: true })
  annualRevenue: string;

  @Column({ name: 'no_of_employees', nullable: true })
  noOfEmployees: string;

  @Column({ name: 'converted', default: false })
  converted: boolean;

  @Column({ name: 'converted_at', type: 'timestamp', nullable: true })
  convertedAt: Date | null;

  @Column({ name: 'converted_deal_id', type: 'int', nullable: true })
  convertedDealId: number | null;

  @Column({ name: 'converted_contact_id', type: 'int', nullable: true })
  convertedContactId: number | null;

  @Column({ name: 'converted_company_id', type: 'int', nullable: true })
  convertedCompanyId: number | null;

  @Column({ name: 'lost_reason', nullable: true })
  lostReason: string;

  @Column({ name: 'lost_notes', type: 'text', nullable: true })
  lostNotes: string;

  @Column({ name: 'sla_policy_id', type: 'int', nullable: true })
  slaPolicyId: number | null;

  @Column({ name: 'sla_status', type: 'varchar', length: 20, default: 'NOT_APPLICABLE' })
  slaStatus: string;

  @Column({ name: 'sla_due_at', type: 'timestamptz', nullable: true })
  slaDueAt: Date | null;

  @Column({ name: 'first_response_at', type: 'timestamptz', nullable: true })
  firstResponseAt: Date | null;

  @Column({ name: 'sla_breached_at', type: 'timestamptz', nullable: true })
  slaBreachedAt: Date | null;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id', type: 'int', nullable: true })
  ownerId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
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
