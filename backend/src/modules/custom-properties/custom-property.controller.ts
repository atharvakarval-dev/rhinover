import {
  Body,
  Controller,
  Get,
  Param,
  ParseEnumPipe,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CreateCustomPropertyDto } from './dto/create-custom-property.dto';
import { CreatePropertyGroupDto } from './dto/create-property-group.dto';
import { SetCustomPropertyValuesDto } from './dto/set-custom-property-values.dto';
import { CustomPropertyObjectType } from './custom-property.enums';
import { CustomPropertyService } from './custom-property.service';

@Controller('custom-properties')
@UseGuards(JwtAuthGuard)
export class CustomPropertyController {
  constructor(private readonly service: CustomPropertyService) {}

  @Get()
  list(
    @Query(
      'objectType',
      new ParseEnumPipe(CustomPropertyObjectType, { optional: true }),
    )
    objectType?: CustomPropertyObjectType,
  ) {
    return this.service.list(objectType);
  }

  @Post('groups')
  createGroup(@Body() body: CreatePropertyGroupDto) {
    return this.service.createGroup(body);
  }

  @Post()
  createProperty(@Body() body: CreateCustomPropertyDto) {
    return this.service.createProperty(body);
  }

  @Get('records/:objectType/:recordId')
  values(
    @Param('objectType', new ParseEnumPipe(CustomPropertyObjectType))
    objectType: CustomPropertyObjectType,
    @Param('recordId', ParseIntPipe) recordId: number,
  ) {
    return this.service.values(objectType, recordId);
  }

  @Get('records/:objectType/:recordId/history')
  history(
    @Param('objectType', new ParseEnumPipe(CustomPropertyObjectType))
    objectType: CustomPropertyObjectType,
    @Param('recordId', ParseIntPipe) recordId: number,
    @Query('take') take?: string,
    @Query('beforeId') beforeId?: string,
  ) {
    return this.service.history(
      objectType,
      recordId,
      take ? Number(take) : undefined,
      beforeId ? Number(beforeId) : undefined,
    );
  }

  @Patch('records/:objectType/:recordId')
  setValues(
    @Param('objectType', new ParseEnumPipe(CustomPropertyObjectType))
    objectType: CustomPropertyObjectType,
    @Param('recordId', ParseIntPipe) recordId: number,
    @Body() body: SetCustomPropertyValuesDto,
  ) {
    return this.service.setValues(objectType, recordId, body);
  }
}
