import {
  Body,
  Controller,
  Delete,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { NoteAssociationService } from './note-association.service';
import { CreateAssociationDto } from './dto/create-association.dto';
import { CreateAssociationResponseDto } from './dto/create-association.response.dto';
import { RemoveAssociationResponseDto } from './dto/remove-association.response.dto';

@Controller('notes')
@UseGuards(JwtAuthGuard)
export class NoteAssociationController {
  constructor(
    private readonly noteAssociationService: NoteAssociationService,
  ) {}

  @Post(':id/associations')
  async create(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateAssociationDto,
  ) {
    const createAssociationResponse = await this.noteAssociationService.create(
      id,
      body,
    );
    return plainToInstance(
      CreateAssociationResponseDto,
      createAssociationResponse,
    );
  }

  @Delete(':id/associations/:associationId')
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @Param('associationId', ParseIntPipe) associationId: number,
  ) {
    const removeAssociationResponse = await this.noteAssociationService.remove(
      id,
      associationId,
    );
    return plainToInstance(
      RemoveAssociationResponseDto,
      removeAssociationResponse,
    );
  }
}
