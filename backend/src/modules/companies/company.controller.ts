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
import { CompanyService } from './company.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { CompanyResponseDto } from './dto/company.response.dto';
import { SearchCompanyDto } from './dto/search-company.dto';
import { SearchCompanyResponseDto } from './dto/search-company.response.dto';
import { CreateCompanyDto } from './dto/create-company.dto';
import { CreateCompanyResponseDto } from './dto/create-company.response.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { UpdateCompanyResponseDto } from './dto/update-company.response.dto';
import { ListCompanyDto } from './dto/list-company.dto';
import { ListCompanyResponseDto } from './dto/list-company.response.dto';
import { ListNoteByTrackableDto } from '../notes/dto/list-note-by-trackable';
import { ListNoteByTrackableResponseDto } from '../notes/dto/list-note-by-trackable.response';
import { NoteService } from '../notes/note.service';
import { TrackableType as NoteTrackableType } from '../notes/enums/trackable-type.enum';
import { TaskService } from '../tasks/task.service';
import { TrackableType as TaskTrackableType } from '../tasks/enums/trackable-type.enum';
import { ListTaskByTrackableDto } from '../tasks/dto/list-task-by-trackable.dto';
import { ListTaskByTrackableResponseDto } from '../tasks/dto/list-task-by-trackable.response.dto';
import { EmailService } from '../emails/email.service';
import { TrackableType as EmailTrackableType } from '../emails/enums/trackable-type.enum';
import { ListEmailByTrackableDto } from '../emails/dto/list-email-by-trackable.dto';
import { ListEmailByTrackableResponseDto } from '../emails/dto/list-email-by-trackable.response.dto';

@Controller('companies')
@UseGuards(JwtAuthGuard)
export class CompanyController {
  constructor(
    private readonly companyService: CompanyService,
    private readonly noteService: NoteService,
    private readonly taskService: TaskService,
    private readonly emailService: EmailService,
  ) {}

  @Post()
  async create(@Body() body: CreateCompanyDto) {
    const createCompanyResponse = await this.companyService.create(body);
    return plainToInstance(CreateCompanyResponseDto, createCompanyResponse);
  }

  @Get('search')
  async search(@Query() params: SearchCompanyDto) {
    const searchResponse = await this.companyService.search(params);
    return plainToInstance(SearchCompanyResponseDto, searchResponse);
  }

  @Get()
  async findAll(@Query() params: ListCompanyDto) {
    const listResponse = await this.companyService.findAll(params);
    return plainToInstance(ListCompanyResponseDto, listResponse);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const company = await this.companyService.findOne(id);
    return plainToInstance(CompanyResponseDto, company);
  }

  @Get(':id/rollups')
  async getAccountRollups(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.getAccountRollup(id);
  }

  @Get(':id/notes')
  async getNotes(
    @Param('id', ParseIntPipe) id: number,
    @Query() params: ListNoteByTrackableDto,
  ) {
    const trackableNotesResponse = await this.noteService.findByTrackable(
      id,
      NoteTrackableType.COMPANY,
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
      TaskTrackableType.COMPANY,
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
      EmailTrackableType.COMPANY,
      params,
    );
    return plainToInstance(ListEmailByTrackableResponseDto, response);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateCompanyDto,
  ) {
    const updateCompanyResponse = await this.companyService.update(id, body);
    return plainToInstance(UpdateCompanyResponseDto, updateCompanyResponse);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.remove(id);
  }

  @Post(':id/restore')
  async restore(@Param('id', ParseIntPipe) id: number) {
    return this.companyService.restore(id);
  }
}
