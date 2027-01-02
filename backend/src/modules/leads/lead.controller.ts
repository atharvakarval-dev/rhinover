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
import { LeadService } from './lead.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { SearchLeadDto } from './dto/search-lead.dto';
import { ConvertToDealDto } from './dto/convert-to-deal.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

import { SdkService } from '../sdk/sdk.service';

@Controller('leads')
@UseGuards(JwtAuthGuard)
export class LeadController {
  constructor(
    private readonly leadService: LeadService,
    private readonly sdkService: SdkService,
  ) {}

  @Get(':id/journey')
  async getJourney(@Param('id', ParseIntPipe) id: number) {
    return this.sdkService.getLeadJourney(id);
  }

  @Post()
  async create(@Body() createLeadDto: CreateLeadDto) {
    return this.leadService.create(createLeadDto);
  }

  @Get()
  async findAll(@Query() query: SearchLeadDto) {
    return this.leadService.findAll(query);
  }

  @Get('kanban')
  async getKanban() {
    return this.leadService.getKanban();
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.leadService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateLeadDto: UpdateLeadDto,
  ) {
    return this.leadService.update(id, updateLeadDto);
  }

  @Post(':id/restore')
  restore(@Param('id', ParseIntPipe) id: number) {
    return this.leadService.restore(id);
  }

  @Delete(':id/permanent')
  async permanentDelete(@Param('id', ParseIntPipe) id: number) {
    return this.leadService.permanentDelete(id);
  }

  @Delete(':id')
  async archive(@Param('id', ParseIntPipe) id: number) {
    return this.leadService.archive(id);
  }

  @Post(':id/convert')
  async convertToDeal(
    @Param('id', ParseIntPipe) id: number,
    @Body() convertToDealDto: ConvertToDealDto,
  ) {
    return this.leadService.convertToDeal(id, convertToDealDto);
  }
}
