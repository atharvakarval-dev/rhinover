import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalendarEvent } from './entities/calendar-event.entity';
import { CalendarAttendee } from './entities/calendar-attendee.entity';
import { EmailAccount } from '../emails/entities/email-account.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { GoogleCalendarService } from './services/google-calendar.service';
import { MicrosoftCalendarService } from './services/microsoft-calendar.service';
import { CalendarService } from './calendar.service';
import { CalendarController } from './calendar.controller';
import { ActivityModule } from '../activites/activity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CalendarEvent,
      CalendarAttendee,
      EmailAccount,
      Contact,
      Company,
      Deal,
      Lead,
    ]),
    ActivityModule,
  ],
  controllers: [CalendarController],
  providers: [
    CalendarService,
    GoogleCalendarService,
    MicrosoftCalendarService,
  ],
  exports: [CalendarService],
})
export class CalendarModule {}
