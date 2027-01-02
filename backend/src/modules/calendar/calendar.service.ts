import { BadRequestException, Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { CalendarEvent } from './entities/calendar-event.entity';
import { CalendarAttendee } from './entities/calendar-attendee.entity';
import { EmailAccount } from '../emails/entities/email-account.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { GoogleCalendarService, StandardCalendarEvent } from './services/google-calendar.service';
import { MicrosoftCalendarService } from './services/microsoft-calendar.service';
import { ActivityService } from '../activites/activity.service';
import { ActionType } from '../activites/enums/action-type.enum';
import { TrackableType } from '../activites/enums/trackable-type.enum';
import { EmailProvider } from '../emails/enums/email-provider.enum';
import { CreateCalendarEventDto } from './dto/create-calendar-event.dto';

export interface CalendarSyncSummary {
  accountsProcessed: number;
  eventsCreated: number;
  eventsUpdated: number;
  attendeesMatched: number;
}

@Injectable()
export class CalendarService {
  private readonly logger = new Logger(CalendarService.name);

  constructor(
    @InjectRepository(CalendarEvent)
    private readonly eventRepo: Repository<CalendarEvent>,
    @InjectRepository(CalendarAttendee)
    private readonly attendeeRepo: Repository<CalendarAttendee>,
    @InjectRepository(EmailAccount)
    private readonly accountRepo: Repository<EmailAccount>,
    @InjectRepository(Contact)
    private readonly contactRepo: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepo: Repository<Company>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
    @InjectRepository(Lead)
    private readonly leadRepo: Repository<Lead>,
    private readonly googleCalendar: GoogleCalendarService,
    private readonly microsoftCalendar: MicrosoftCalendarService,
    private readonly activityService: ActivityService,
  ) {}

  async syncAllAccounts(
    organizationId: number,
    userId?: number,
  ): Promise<CalendarSyncSummary> {
    const whereClause: any = { organizationId };
    if (userId) whereClause.userId = userId;

    const accounts = await this.accountRepo.find({ where: whereClause });
    const eligible = accounts.filter(
      (a) =>
        (a.provider === EmailProvider.GMAIL ||
          a.provider === EmailProvider.OUTLOOK ||
          (a.provider as string) === 'gmail' ||
          (a.provider as string) === 'outlook') &&
        !!a.accessToken,
    );

    let eventsCreated = 0;
    let eventsUpdated = 0;
    let attendeesMatched = 0;

    for (const account of eligible) {
      try {
        let rawEvents: StandardCalendarEvent[] = [];
        if (
          account.provider === EmailProvider.GMAIL ||
          (account.provider as string) === 'gmail'
        ) {
          rawEvents = await this.googleCalendar.fetchEvents(account.accessToken);
        } else if (
          account.provider === EmailProvider.OUTLOOK ||
          (account.provider as string) === 'outlook'
        ) {
          rawEvents = await this.microsoftCalendar.fetchEvents(account.accessToken);
        }

        for (const item of rawEvents) {
          const res = await this.upsertSyncedEvent(
            organizationId,
            account.userId,
            item,
          );
          if (res.isNew) eventsCreated += 1;
          else eventsUpdated += 1;
          attendeesMatched += res.matchedCount;
        }
      } catch (err: any) {
        this.logger.error(
          `Failed to sync calendar for account ${account.email}: ${err?.message || err}`,
        );
      }
    }

    return {
      accountsProcessed: eligible.length,
      eventsCreated,
      eventsUpdated,
      attendeesMatched,
    };
  }

  private async upsertSyncedEvent(
    organizationId: number,
    userId: number,
    item: StandardCalendarEvent,
  ): Promise<{ isNew: boolean; matchedCount: number }> {
    let existing = await this.eventRepo.findOne({
      where: {
        iCalUid: item.iCalUid,
        originalStartTime: item.originalStartTime,
      },
      relations: ['attendees'],
    });

    const isNew = !existing;
    let matchedContact: Contact | null = null;
    let matchedCompanyId: number | null = null;
    let matchedCount = 0;

    // Match attendees with CRM contacts
    const attendeeEmails = item.attendees.map((a) => a.email);
    if (attendeeEmails.length > 0) {
      const contacts = await this.contactRepo.find({
        where: {
          email: In(attendeeEmails),
          organizationId,
        },
      });

      if (contacts.length > 0) {
        matchedContact = contacts[0];
        matchedCompanyId = matchedContact.companyId || null;
        matchedCount = contacts.length;
      }
    }

    const eventData: Partial<CalendarEvent> = {
      organizationId,
      iCalUid: item.iCalUid,
      originalStartTime: item.originalStartTime,
      externalEventId: item.externalEventId,
      title: item.title,
      description: item.description,
      location: item.location,
      conferenceUrl: item.conferenceUrl,
      startsAt: item.startsAt,
      endsAt: item.endsAt,
      isAllDay: item.isAllDay,
      status: item.status,
      organizerEmail: item.organizerEmail,
      provider: item.provider,
      syncedByUserId: userId,
      contactId: matchedContact ? matchedContact.id : (existing?.contactId ?? null),
      companyId: matchedCompanyId ?? existing?.companyId ?? null,
      dealId: existing?.dealId ?? null,
    };

    let savedEvent: CalendarEvent;
    if (existing) {
      Object.assign(existing, eventData);
      savedEvent = await this.eventRepo.save(existing);
    } else {
      const created = this.eventRepo.create(eventData);
      savedEvent = await this.eventRepo.save(created);
    }

    // Save Attendees
    for (const att of item.attendees) {
      let attendeeRecord = await this.attendeeRepo.findOne({
        where: {
          eventId: savedEvent.id,
          email: att.email,
        },
      });

      const matched = matchedContact?.email?.toLowerCase() === att.email ? matchedContact.id : null;

      if (attendeeRecord) {
        attendeeRecord.name = att.name;
        attendeeRecord.responseStatus = att.responseStatus;
        attendeeRecord.isOrganizer = att.isOrganizer;
        if (matched) attendeeRecord.contactId = matched;
        await this.attendeeRepo.save(attendeeRecord);
      } else {
        const newAtt = this.attendeeRepo.create({
          organizationId,
          eventId: savedEvent.id,
          email: att.email,
          name: att.name,
          responseStatus: att.responseStatus,
          isOrganizer: att.isOrganizer,
          contactId: matched,
        });
        await this.attendeeRepo.save(newAtt);
      }
    }

    // Stamp activity on timeline for newly discovered meetings
    if (isNew && (savedEvent.contactId || savedEvent.companyId)) {
      try {
        await this.activityService.create({
          organizationId,
          trackableId: savedEvent.contactId || savedEvent.companyId!,
          trackableType: savedEvent.contactId
            ? TrackableType.CONTACT
            : TrackableType.COMPANY,
          action: ActionType.MEETING,
          parameters: {
            title: savedEvent.title,
            startsAt: savedEvent.startsAt,
            endsAt: savedEvent.endsAt,
            conferenceUrl: savedEvent.conferenceUrl,
            attendeeCount: item.attendees.length,
          },
          ownerId: userId,
        });
      } catch (err: any) {
        this.logger.warn(`Could not stamp timeline activity for meeting: ${err?.message}`);
      }
    }

    return { isNew, matchedCount };
  }

  async getEvents(
    organizationId: number,
    query: {
      recordType?: 'contact' | 'company' | 'deal' | 'lead';
      recordId?: number;
      limit?: number;
      upcoming?: boolean;
    },
  ) {
    const qb = this.eventRepo
      .createQueryBuilder('event')
      .leftJoinAndSelect('event.attendees', 'attendees')
      .leftJoinAndSelect('event.contact', 'contact')
      .leftJoinAndSelect('event.company', 'company')
      .leftJoinAndSelect('event.deal', 'deal')
      .where('event.organizationId = :organizationId', { organizationId });

    if (query.recordType === 'lead' && query.recordId) {
      qb.andWhere('event.leadId = :leadId', { leadId: query.recordId });
    } else if (query.recordType === 'contact' && query.recordId) {
      qb.andWhere('event.contactId = :contactId', { contactId: query.recordId });
    } else if (query.recordType === 'company' && query.recordId) {
      qb.andWhere('event.companyId = :companyId', { companyId: query.recordId });
    } else if (query.recordType === 'deal' && query.recordId) {
      qb.andWhere('event.dealId = :dealId', { dealId: query.recordId });
    }

    if (query.upcoming) {
      qb.andWhere('event.endsAt >= :now', { now: new Date() });
      qb.orderBy('event.startsAt', 'ASC');
    } else {
      qb.orderBy('event.startsAt', 'DESC');
    }

    qb.take(query.limit || 50);
    return qb.getMany();
  }

  async createEvent(
    organizationId: number,
    userId: number,
    dto: CreateCalendarEventDto,
  ): Promise<CalendarEvent> {
    if (dto.leadId != null && !await this.leadRepo.existsBy({ id: dto.leadId, organizationId })) {
      throw new NotFoundException('Lead not found.');
    }
    if (!(Date.parse(dto.endsAt) > Date.parse(dto.startsAt))) {
      throw new BadRequestException('The meeting must end after it starts.');
    }
    const startsAt = new Date(dto.startsAt);
    const endsAt = new Date(dto.endsAt);
    const iCalUid = `manual-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;

    const event = this.eventRepo.create({
      organizationId,
      iCalUid,
      originalStartTime: startsAt,
      title: dto.title,
      description: dto.description || null,
      location: dto.location || null,
      conferenceUrl: dto.conferenceUrl || null,
      startsAt,
      endsAt,
      isAllDay: !!dto.isAllDay,
      status: 'confirmed',
      provider: 'manual',
      syncedByUserId: userId,
      contactId: dto.contactId || null,
      companyId: dto.companyId || null,
      dealId: dto.dealId || null,
      leadId: dto.leadId ?? null,
    });

    const saved = await this.eventRepo.save(event);

    if (dto.attendeeEmails && dto.attendeeEmails.length > 0) {
      for (const email of dto.attendeeEmails) {
        const attendee = this.attendeeRepo.create({
          organizationId,
          eventId: saved.id,
          email: email.toLowerCase().trim(),
          isOrganizer: false,
        });
        await this.attendeeRepo.save(attendee);
      }
    }

    if (saved.contactId || saved.companyId || saved.dealId || saved.leadId) {
      try {
        await this.activityService.create({
          organizationId,
          trackableId: (saved.contactId || saved.companyId || saved.dealId || saved.leadId)!,
          trackableType: saved.contactId
            ? TrackableType.CONTACT
            : saved.companyId
              ? TrackableType.COMPANY
              : saved.dealId
                ? TrackableType.DEAL
                : TrackableType.LEAD,
          action: ActionType.MEETING,
          parameters: {
            title: saved.title,
            startsAt: saved.startsAt,
            endsAt: saved.endsAt,
            conferenceUrl: saved.conferenceUrl,
          },
          ownerId: userId,
        });
      } catch (err: any) {
        this.logger.warn(`Could not stamp timeline activity: ${err?.message}`);
      }
    }

    return this.eventRepo.findOneOrFail({
      where: { id: saved.id },
      relations: ['attendees', 'contact', 'company', 'deal'],
    });
  }

  async deleteEvent(organizationId: number, id: number) {
    const event = await this.eventRepo.findOne({
      where: { id, organizationId },
    });
    if (!event) throw new NotFoundException('Calendar event not found.');
    await this.eventRepo.remove(event);
    return { success: true, message: 'Calendar event removed.' };
  }
}
