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
  @Expose()
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Expose()
  @Column({ name: 'call_sid', type: 'varchar', length: 64, nullable: true })
  callSid: string | null;

  @Expose()
  @Column({ name: 'direction', length: 20, default: 'outbound' })
  direction: string;

  @Expose()
  @Column({ name: 'recording_duration', type: 'integer', nullable: true })
  recordingDuration: number | null;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'owner_id', type: 'int', nullable: true })
  ownerId: number | null;

  @Expose()
  @Column({
    type: 'enum',
    enum: CallType,
    default: CallType.OUTGOING,
  })
  type: CallType;

  @Expose()
  @Column({
    type: 'enum',
    enum: CallStatus,
    default: CallStatus.COMPLETED,
  })
  status: CallStatus;

  @Expose()
  @Column({
    name: 'telephony_medium',
    type: 'enum',
    enum: TelephonyMedium,
    default: TelephonyMedium.MANUAL,
  })
  telephonyMedium: TelephonyMedium;

  @Expose()
  @Column({ name: 'from_number', nullable: true })
  fromNumber: string;

  @Expose()
  @Column({ name: 'to_number', nullable: true })
  toNumber: string;

  @Expose()
  @Column({ name: 'caller_name', nullable: true })
  callerName: string;

  @Expose()
  @Column({ name: 'receiver_name', nullable: true })
  receiverName: string;

  @Expose()
  @Column({ type: 'integer', default: 0 })
  duration: number; // in seconds

  @Expose()
  @Column({ name: 'start_time', type: 'timestamp with time zone', default: () => 'CURRENT_TIMESTAMP' })
  startTime: Date;

  @Expose()
  @Column({ name: 'end_time', type: 'timestamp with time zone', nullable: true })
  endTime: Date | null;

  @Expose()
  @Column({ name: 'recording_url', type: 'text', nullable: true })
  recordingUrl: string | null;

  @Expose()
  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @Expose()
  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Expose()
  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Expose()
  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Expose()
  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'owner_id' })
  @Expose()
  owner: User;

  @ManyToOne(() => Lead, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'lead_id' })
  @Expose()
  lead: Lead | null;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  @Expose()
  deal: Deal | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  @Expose()
  contact: Contact | null;

  @ManyToOne(() => Company, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'company_id' })
  @Expose()
  company: Company | null;
}
