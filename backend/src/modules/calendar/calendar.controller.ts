import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { CalendarService } from './calendar.service';
import { CreateCalendarEventDto } from './dto/create-calendar-event.dto';

@Controller('calendar')
@UseGuards(JwtAuthGuard)
export class CalendarController {
  constructor(
    private readonly calendarService: CalendarService,
    private readonly cls: ClsService,
  ) {}

  private getCurrentUser(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  @Post('sync')
  async syncCalendar() {
    const user = this.getCurrentUser();
    return this.calendarService.syncAllAccounts(
      user.organizationId,
      user.id,
    );
  }

  @Get('events')
  async getEvents(
    @Query('upcoming') upcoming?: string,
    @Query('limit', new ParseIntPipe({ optional: true })) limit?: number,
  ) {
    const user = this.getCurrentUser();
    return this.calendarService.getEvents(user.organizationId, {
      upcoming: upcoming === 'true',
      limit,
    });
  }

  @Get('events/:recordType/:recordId')
  async getRecordEvents(
    @Param('recordType') recordType: 'contact' | 'company' | 'deal' | 'lead',
    @Param('recordId', ParseIntPipe) recordId: number,
  ) {
    const user = this.getCurrentUser();
    return this.calendarService.getEvents(user.organizationId, {
      recordType,
      recordId,
    });
  }

  @Post('events')
  async createEvent(@Body() dto: CreateCalendarEventDto) {
    const user = this.getCurrentUser();
    return this.calendarService.createEvent(
      user.organizationId,
      user.id,
      dto,
    );
  }

  @Delete('events/:id')
  async deleteEvent(@Param('id', ParseIntPipe) id: number) {
    const user = this.getCurrentUser();
    return this.calendarService.deleteEvent(user.organizationId, id);
  }
}
