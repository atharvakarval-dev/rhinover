import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AssociationObjectType } from './association-object-type.enum';
import { AssociationService } from './association.service';
import { CreateRecordAssociationDto } from './dto/create-record-association.dto';
import { RecordAssociationResponseDto } from './dto/record-association.response.dto';

@Controller('associations')
@UseGuards(JwtAuthGuard)
export class AssociationController {
  constructor(private readonly associationService: AssociationService) {}

  @Post()
  async create(@Body() body: CreateRecordAssociationDto) {
    const result = await this.associationService.create(body);
    return plainToInstance(RecordAssociationResponseDto, result);
  }

  @Get(':recordType/:recordId')
  async findForRecord(
    @Param('recordType', new ParseEnumPipe(AssociationObjectType))
    recordType: AssociationObjectType,
    @Param('recordId', ParseIntPipe) recordId: number,
  ) {
    const result = await this.associationService.findForRecord(
      recordType,
      recordId,
    );
    return plainToInstance(RecordAssociationResponseDto, result);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.associationService.remove(id);
  }
}
