import {
  Entity,
  Column,
  Index,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { CalendarEvent } from 'src/modules/calendar/entities/calendar-event.entity';
import { Contact } from '../../contacts/entities/contact.entity';

@Entity('calendar_attendees')
@Index('idx_calendar_attendees_event_email', ['eventId', 'email'], {
  unique: true,
})
@Index('idx_calendar_attendees_contact_id', ['contactId'])
export class CalendarAttendee extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'event_id' })
  eventId: number;

  @Column({ type: 'varchar', length: 255 })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  name: string | null;

  @Column({ name: 'response_status', type: 'varchar', length: 50, nullable: true })
  responseStatus: string | null;

  @Column({ name: 'is_organizer', type: 'boolean', default: false })
  isOrganizer: boolean;

  @Column({ name: 'contact_id', type: 'int', nullable: true })
  contactId: number | null;

  @ManyToOne(() => CalendarEvent, (event) => event.attendees, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'event_id' })
  event: CalendarEvent;

  @ManyToOne(() => Contact, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'contact_id' })
  contact: Contact | null;
}
