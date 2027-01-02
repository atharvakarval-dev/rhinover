import { Expose } from 'class-transformer';
import {
  Entity,
  Column,
  Index,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CalendarAttendee } from 'src/modules/calendar/entities/calendar-attendee.entity';
import { Company } from '../../companies/entities/company.entity';
import { Contact } from '../../contacts/entities/contact.entity';
import { Deal } from '../../deals/entities/deal.entity';
import { User } from '../../users/entities/user.entity';

@Entity('calendar_events')
@Index('idx_calendar_events_org_starts', ['organizationId', 'startsAt'])
@Index('idx_calendar_events_company_starts', ['companyId', 'startsAt'])
@Index('idx_calendar_events_contact_starts', ['contactId', 'startsAt'])
@Index('idx_calendar_events_deal_starts', ['dealId', 'startsAt'])
@Index('idx_calendar_events_ical_start', ['iCalUid', 'originalStartTime'], {
  unique: true,
})
export class CalendarEvent extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ name: 'ical_uid', type: 'varchar', length: 255 })
  iCalUid: string;

  @Expose()
  @Column({ name: 'original_start_time', type: 'timestamp' })
  originalStartTime: Date;

  @Expose()
  @Column({ name: 'recurring_event_id', type: 'varchar', length: 255, nullable: true })
  recurringEventId: string | null;

  @Expose()
  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Expose()
  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Expose()
  @Column({ name: 'conference_url', type: 'varchar', length: 500, nullable: true })
  conferenceUrl: string | null;

  @Expose()
  @Column({ name: 'starts_at', type: 'timestamp' })
  startsAt: Date;

  @Expose()
  @Column({ name: 'ends_at', type: 'timestamp' })
  endsAt: Date;

  @Expose()
  @Column({ name: 'is_all_day', type: 'boolean', default: false })
  isAllDay: boolean;

  @Expose()
  @Column({ type: 'varchar', length: 50, default: 'confirmed' })
  status: string;

  @Expose()
  @Column({ name: 'organizer_email', type: 'varchar', length: 255, nullable: true })
  organizerEmail: string | null;

  @Expose()
  @Column({ type: 'varchar', length: 50, default: 'manual' })
  provider: string;

  @Expose()
  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @Expose()
  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Expose()
  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Expose()
  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Expose()
  @Column({ name: 'synced_by_user_id', type: 'int', nullable: true })
  syncedByUserId: number | null;

  @Expose()
  @Column({ name: 'external_event_id', type: 'varchar', length: 255, nullable: true })
  externalEventId: string | null;

  @Expose()
  @OneToMany(() => CalendarAttendee, (att: CalendarAttendee) => att.event, {
    cascade: true,
  })
  attendees: CalendarAttendee[];

  @ManyToOne(() => Company, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'company_id' })
  @Expose()
  company: Company | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  @Expose()
  contact: Contact | null;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  @Expose()
  deal: Deal | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'synced_by_user_id' })
  syncedByUser: User | null;
}
