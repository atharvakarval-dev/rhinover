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
import { TaskAssociationService } from './task-association.service';
import { CreateAssociationDto } from './dto/create-association.dto';
import { CreateAssociationResponseDto } from './dto/create-association.response.dto';
import { RemoveAssociationResponseDto } from './dto/remove-association.response.dto';

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TaskAssociationController {
  constructor(
    private readonly taskAssociationService: TaskAssociationService,
  ) {}

  @Post(':id/associations')
  async create(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: CreateAssociationDto,
  ) {
    const createAssociationResponse = await this.taskAssociationService.create(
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
    const removeAssociationResponse = await this.taskAssociationService.remove(
      id,
      associationId,
    );
    return plainToInstance(
      RemoveAssociationResponseDto,
      removeAssociationResponse,
    );
  }
}
