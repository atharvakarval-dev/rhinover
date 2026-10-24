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
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'ical_uid', type: 'varchar', length: 255 })
  iCalUid: string;

  @Column({ name: 'original_start_time', type: 'timestamp' })
  originalStartTime: Date;

  @Column({ name: 'recurring_event_id', type: 'varchar', length: 255, nullable: true })
  recurringEventId: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  title: string | null;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  location: string | null;

  @Column({ name: 'conference_url', type: 'varchar', length: 500, nullable: true })
  conferenceUrl: string | null;

  @Column({ name: 'starts_at', type: 'timestamp' })
  startsAt: Date;

  @Column({ name: 'ends_at', type: 'timestamp' })
  endsAt: Date;

  @Column({ name: 'is_all_day', type: 'boolean', default: false })
  isAllDay: boolean;

  @Column({ type: 'varchar', length: 50, default: 'confirmed' })
  status: string;

  @Column({ name: 'organizer_email', type: 'varchar', length: 255, nullable: true })
  organizerEmail: string | null;

  @Column({ type: 'varchar', length: 50, default: 'manual' })
  provider: string;

  @Column({ name: 'company_id', type: 'int', nullable: true })
  companyId: number | null;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @Column({ name: 'deal_id', type: 'int', nullable: true })
  dealId: number | null;

  @Column({ name: 'synced_by_user_id', type: 'int', nullable: true })
  syncedByUserId: number | null;

  @Column({ name: 'external_event_id', type: 'varchar', length: 255, nullable: true })
  externalEventId: string | null;

  @OneToMany(() => CalendarAttendee, (att: CalendarAttendee) => att.event, {
    cascade: true,
  })
  attendees: CalendarAttendee[];

  @ManyToOne(() => Company, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'company_id' })
  company: Company | null;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;

  @ManyToOne(() => Deal, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'deal_id' })
  deal: Deal | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'synced_by_user_id' })
  syncedByUser: User | null;
}
