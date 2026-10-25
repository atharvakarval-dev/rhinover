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
import { Lead } from '../../leads/entities/lead.entity';
import { Deal } from '../../deals/entities/deal.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { Company } from '../../companies/entities/company.entity';
import { CallType, CallStatus, TelephonyMedium } from '../enums/call-log.enum';

@Entity('call_logs')
@Index('idx_call_logs_organization_id', ['organizationId'])
@Index('idx_call_logs_org_created_at', ['organizationId', 'createdAt'])
@Index('idx_call_logs_owner_id', ['ownerId'])
@Index('idx_call_logs_deal_id', ['dealId'])
@Index('idx_call_logs_lead_id', ['leadId'])
@Index('idx_call_logs_contact_id', ['contactId'])
@Index('idx_call_logs_call_sid', ['callSid'])
export class CallLog extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ name: 'call_sid', type: 'varchar', length: 64, nullable: true })
  callSid: string | null;

  @Column({ name: 'direction', length: 20, default: 'outbound' })
  direction: string;

  @Column({ name: 'recording_duration', type: 'integer', nullable: true })
  recordingDuration: number | null;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id', type: 'int', nullable: true })
  ownerId: number | null;

  @Column({
    type: 'enum',
    enum: CallType,
    default: CallType.OUTGOING,
  })
  type: CallType;

  @Column({
    type: 'enum',
    enum: CallStatus,
    default: CallStatus.COMPLETED,
  })
  status: CallStatus;

  @Column({
    name: 'telephony_medium',
    type: 'enum',
    enum: TelephonyMedium,
    default: TelephonyMedium.MANUAL,
  })
  telephonyMedium: TelephonyMedium;

  @Column({ name: 'from_number', nullable: true })
  fromNumber: string;

  @Column({ name: 'to_number', nullable: true })
  toNumber: string;

  @Column({ name: 'caller_name', nullable: true })
  callerName: string;

  @Column({ name: 'receiver_name', nullable: true })
  receiverName: string;

  @Column({ type: 'integer', default: 0 })
  duration: number; // in seconds

  @Column({ name: 'start_time', type: 'timestamp with time zone', default: () => 'CURRENT_TIMESTAMP' })
  startTime: Date;

  @Column({ name: 'end_time', type: 'timestamp with time zone', nullable: true })
  endTime: Date | null;

  @Column({ name: 'recording_url', type: 'text', nullable: true })
  recordingUrl: string | null;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'lead_id' })
  lead: Lead | null;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  deal: Deal | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;

  @ManyToOne(() => Company, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'company_id' })
  company: Company | null;
}
