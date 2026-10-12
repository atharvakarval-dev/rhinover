import {
  Controller,
  Delete,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
  Patch,
} from '@nestjs/common';
import { DealService } from './deal.service';
import { CreateDealDto } from './dto/create-deal.dto';
import { CreateDealResponseDto } from './dto/create-deal.response.dto';
import { UpdateDealDto } from './dto/update-deal.dto';
import { UpdateDealResponseDto } from './dto/update-deal.response.dto';
import { KanbanDealDto } from './dto/kanban-deal.dto';
import { KanbanDealResponseDto } from './dto/kanban-deal.response.dto';
import { ListDealsDto } from './dto/list-deals.dto';
import { DealResponseDto } from './dto/deal.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { NoteService } from '../notes/note.service';
import { ListNoteByTrackableDto } from '../notes/dto/list-note-by-trackable';
import { ListNoteByTrackableResponseDto } from '../notes/dto/list-note-by-trackable.response';
import { TrackableType as NoteTrackableType } from '../notes/enums/trackable-type.enum';
import { TaskService } from '../tasks/task.service';
import { TrackableType as TaskTrackableType } from '../tasks/enums/trackable-type.enum';
import { ListTaskByTrackableDto } from '../tasks/dto/list-task-by-trackable.dto';
import { ListTaskByTrackableResponseDto } from '../tasks/dto/list-task-by-trackable.response.dto';
import { EmailService } from '../emails/email.service';
import { TrackableType as EmailTrackableType } from '../emails/enums/trackable-type.enum';
import { ListEmailByTrackableDto } from '../emails/dto/list-email-by-trackable.dto';
import { ListEmailByTrackableResponseDto } from '../emails/dto/list-email-by-trackable.response.dto';
import { SearchDealDto } from './dto/search-deal.dto';
import { SearchDealResponseDto } from './dto/search-deal.response.dto';

@Controller('deals')
@UseGuards(JwtAuthGuard)
export class DealController {
  constructor(
    private readonly dealService: DealService,
    private readonly noteService: NoteService,
    private readonly taskService: TaskService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  async create(@Body() body: CreateDealDto) {
    const createDealResponse = await this.dealService.create(body);
    return plainToInstance(CreateDealResponseDto, createDealResponse);
  }

  @Get('search')
  async search(@Query() params: SearchDealDto) {
    const searchResponse = await this.dealService.search(params);
    return plainToInstance(SearchDealResponseDto, searchResponse);
  }

  @Get('kanban')
  async findKanban(@Query() params: KanbanDealDto) {
    const kanbanResponse = await this.dealService.findKanban(params);
    return plainToInstance(KanbanDealResponseDto, kanbanResponse);
  }

  @Get()
  async findAll(@Query() params: ListDealsDto) {
    return this.dealService.findAll(params);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const deal = await this.dealService.findOne(id);
    return plainToInstance(DealResponseDto, deal);
  }

  @Get(':id/notes')
  async getNotes(
    @Param('id', ParseIntPipe) id: number,
    @Query() params: ListNoteByTrackableDto,
  ) {
    const trackableNotesResponse = await this.noteService.findByTrackable(
      id,
      NoteTrackableType.DEAL,
      params,
    );
    return plainToInstance(
      ListNoteByTrackableResponseDto,
      trackableNotesResponse,
    );
  }

  @Get(':id/tasks')
  async findTasks(
    @Param('id', ParseIntPipe) id: number,
    @Query() params: ListTaskByTrackableDto,
  ) {
    const response = await this.taskService.findByTrackable(
      id,
      TaskTrackableType.DEAL,
      params,
    );
    return plainToInstance(ListTaskByTrackableResponseDto, response);
  }

  @Get(':id/emails')
  async getEmails(
    @Param('id', ParseIntPipe) id: number,
    @Query() params: ListEmailByTrackableDto,
  ) {
    const response = await this.emailService.findByTrackable(
      id,
      EmailTrackableType.DEAL,
      params,
    );
    return plainToInstance(ListEmailByTrackableResponseDto, response);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateDealDto,
  ) {
    const updateDealResponse = await this.dealService.update(id, body);
    return plainToInstance(UpdateDealResponseDto, updateDealResponse);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.dealService.remove(id);
  }

  @Post(':id/restore')
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.dealService.restore(id);
  }
}
