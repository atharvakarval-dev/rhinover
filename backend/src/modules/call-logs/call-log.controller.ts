import {
  Controller,
  Delete,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { CallLogService } from './call-log.service';
import { CreateCallLogDto } from './dto/create-call-log.dto';
import { UpdateCallLogDto } from './dto/update-call-log.dto';
import { ListCallLogsDto } from './dto/list-call-logs.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('call-logs')
@UseGuards(JwtAuthGuard)
export class CallLogController {
  constructor(private readonly callLogService: CallLogService) {}

  @Post()
  async create(@Body() createCallLogDto: CreateCallLogDto) {
    return this.callLogService.create(createCallLogDto);
  }

  @Get()
  async findAll(@Query() query: ListCallLogsDto) {
    return this.callLogService.findAll(query);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.callLogService.findOne(id);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() updateCallLogDto: UpdateCallLogDto,
  ) {
    return this.callLogService.update(id, updateCallLogDto);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.callLogService.remove(id);
  }
}
