import {
  Controller,
  Delete,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Put,
  ParseIntPipe,
  Query,
} from '@nestjs/common';
import { ContactService } from './contact.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { ContactResponseDto } from './dto/contact.response.dto';
import { SearchContactDto } from './dto/search-contact.dto';
import { SearchContactResponseDto } from './dto/search-contact.response.dto';
import { CreateContactDto } from './dto/create-contact.dto';
import { CreateContactResponseDto } from './dto/create-contact.response.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { UpdateContactResponseDto } from './dto/update-contact.response.dto';
import { ListContactDto } from './dto/list-contact.dto';
import { ListContactResponseDto } from './dto/list-contact.response.dto';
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

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactController {
  constructor(
    private readonly contactService: ContactService,
    private readonly noteService: NoteService,
    private readonly taskService: TaskService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  async create(@Body() body: CreateContactDto) {
    const createContactResponse = await this.contactService.create(body);
    return plainToInstance(CreateContactResponseDto, createContactResponse);
  }

  @Get('search')
  async search(@Query() params: SearchContactDto) {
    const searchResponse = await this.contactService.search(params);
    return plainToInstance(SearchContactResponseDto, searchResponse);
  }

  @Get()
  async findAll(@Query() params: ListContactDto) {
    const listResponse = await this.contactService.findAll(params);
    return plainToInstance(ListContactResponseDto, listResponse);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const contact = await this.contactService.findOne(id);
    return plainToInstance(ContactResponseDto, contact);
  }

  @Get(':id/notes')
  async getNotes(
    @Param('id', ParseIntPipe) id: number,
    @Query() params: ListNoteByTrackableDto,
  ) {
    const trackableNotesResponse = await this.noteService.findByTrackable(
      id,
      NoteTrackableType.CONTACT,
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
      TaskTrackableType.CONTACT,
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
      EmailTrackableType.CONTACT,
      params,
    );
    return plainToInstance(ListEmailByTrackableResponseDto, response);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateContactDto,
  ) {
    const updateContactResponse = await this.contactService.update(id, body);
    return plainToInstance(UpdateContactResponseDto, updateContactResponse);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.contactService.remove(id);
  }

  @Post(':id/restore')
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.contactService.restore(id);
  }
}
