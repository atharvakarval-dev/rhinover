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
import { User } from 'src/modules/users/entities/user.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { Contact } from 'src/modules/contacts/entities/contact.entity';
import { Company } from 'src/modules/companies/entities/company.entity';
import { Deal } from 'src/modules/deals/entities/deal.entity';

export enum NurtureStatus {
  ACTIVE = 'ACTIVE',
  SNOOZED = 'SNOOZED',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING = 'WAITING',
  COMPLETED = 'COMPLETED',
  CONVERTED = 'CONVERTED',
  UNQUALIFIED = 'UNQUALIFIED',
  EXITED = 'EXITED',
}

export enum NurturePriority {
  HIGH = 'HIGH',
  MEDIUM = 'MEDIUM',
  LOW = 'LOW',
}

@Entity('nurture_enrollments')
@Index('idx_nurture_organization_id', ['organizationId'])
@Index('idx_nurture_owner_id', ['ownerId'])
@Index('idx_nurture_status', ['status'])
@Index('idx_nurture_next_at', ['nextNurtureAt'])
export class NurtureEnrollment extends BaseEntity {
  @Expose()
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @Expose()
  @Column({ name: 'contact_id', nullable: true })
  contactId: number;

  @ManyToOne(() => Contact, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  @Expose()
  contact: Contact;

  @Expose()
  @Column({ name: 'company_id', nullable: true })
  companyId: number;

  @ManyToOne(() => Company, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'company_id' })
  @Expose()
  company: Company;

  @Expose()
  @Column({ name: 'deal_id', nullable: true })
  dealId: number;

  @ManyToOne(() => Deal, { onDelete: 'CASCADE', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  @Expose()
  deal: Deal;

  @Expose()
  @Column({ name: 'owner_id', nullable: true })
  ownerId: number;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'owner_id' })
  @Expose()
  owner: User;

  @Expose()
  @Column({ name: 'enrolled_by_user_id', nullable: true })
  enrolledByUserId: number;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'enrolled_by_user_id' })
  enrolledByUser: User;

  @Expose()
  @Column({ type: 'enum', enum: NurtureStatus, default: NurtureStatus.ACTIVE })
  status: NurtureStatus;

  @Expose()
  @Column({ nullable: true })
  reason: string;

  @Expose()
  @Column({ nullable: true })
  source: string;

  @Expose()
  @Column({
    type: 'enum',
    enum: NurturePriority,
    default: NurturePriority.MEDIUM,
  })
  priority: NurturePriority;

  @Expose()
  @Column({ type: 'int', default: 0 })
  score: number;

  @Expose()
  @Column({ name: 'next_nurture_at', type: 'timestamp', nullable: true })
  nextNurtureAt: Date;

  @Expose()
  @Column({ name: 'last_nurture_at', type: 'timestamp', nullable: true })
  lastNurtureAt: Date;

  @Expose()
  @Column({ name: 'last_activity_at', type: 'timestamp', nullable: true })
  lastActivityAt: Date;

  @Expose()
  @Column({ name: 'last_engagement_at', type: 'timestamp', nullable: true })
  lastEngagementAt: Date;

  @Expose()
  @Column({
    name: 'enrollment_date',
    type: 'timestamp',
    default: () => 'CURRENT_TIMESTAMP',
  })
  enrollmentDate: Date;

  @Expose()
  @Column({ name: 'snoozed_until', type: 'timestamp', nullable: true })
  snoozedUntil: Date;

  @Expose()
  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date;

  @Expose()
  @Column({ name: 'exited_at', type: 'timestamp', nullable: true })
  exitedAt: Date;

  @Expose()
  @Column({ name: 'exit_reason', nullable: true })
  exitReason: string;

  @Expose()
  @Column({ name: 'sequence_id', nullable: true })
  sequenceId: number;

  @Expose()
  @Column({ name: 'automation_enrollment_id', nullable: true })
  automationEnrollmentId: number;

  @Expose()
  @Column({ type: 'text', nullable: true })
  notes: string;
}
