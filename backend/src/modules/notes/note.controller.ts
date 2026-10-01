import {
  Controller,
  Post,
  Body,
  UseGuards,
  Patch,
  Param,
  Delete,
  ParseIntPipe,
  Get,
  Query,
} from '@nestjs/common';
import { NoteService } from './note.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { CreateNoteDto } from './dto/create-note.dto';
import { CreateNoteResponseDto } from './dto/create-note.response.dto';
import { PatchNoteDto } from './dto/patch-note.dto';
import { PatchNoteResponseDto } from './dto/patch-note.response.dto';
import { RemoveNoteResponseDto } from './dto/remove-note.response';
import { ListNoteDto } from './dto/list-note.dto';
import { ListNoteResponseDto } from './dto/list-note.response.dto';
import { NoteDetailResponseDto } from './dto/note-detail.response.dto';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NoteController {
  constructor(private readonly noteService: NoteService) {}

  @Post()
  async create(@Body() body: CreateNoteDto) {
    const createNoteResponse = await this.noteService.create(body);
    return plainToInstance(CreateNoteResponseDto, createNoteResponse);
  }

  @Get()
  async findAll(@Query() params: ListNoteDto) {
    return plainToInstance(
      ListNoteResponseDto,
      await this.noteService.findAll(params),
    );
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return plainToInstance(
      NoteDetailResponseDto,
      await this.noteService.findOne(id),
    );
  }

  @Patch(':id')
  async patch(@Param('id') id: number, @Body() body: PatchNoteDto) {
    const patchNoteResponse = await this.noteService.patch(id, body);
    return plainToInstance(PatchNoteResponseDto, patchNoteResponse);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const removeNoteResponse = await this.noteService.remove(id);
    return plainToInstance(RemoveNoteResponseDto, removeNoteResponse);
  }
}
