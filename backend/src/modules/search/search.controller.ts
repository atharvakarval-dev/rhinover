import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SaveViewDto } from './dto/save-view.dto';
import { SearchService } from './search.service';
import { BulkActionDto } from './dto/bulk-action.dto';

@Controller('search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private readonly service: SearchService) {}

  @Get()
  search(@Query('q') query = '') {
    return this.service.search(query);
  }

  @Post('recent/:objectType/:recordId')
  recordView(
    @Param('objectType') objectType: string,
    @Param('recordId', ParseIntPipe) recordId: number,
  ) {
    return this.service.recordView(objectType, recordId);
  }

  @Get('recent')
  recentlyViewed() {
    return this.service.recentlyViewed();
  }

  @Get('views')
  listViews(@Query('objectType') objectType?: string) {
    return this.service.listViews(objectType);
  }

  @Get('views/:id/records')
  viewRecords(
    @Param('id', ParseIntPipe) id: number,
    @Query('take') take?: string,
    @Query('skip') skip?: string,
  ) {
    return this.service.viewRecords(id, Number(take) || 25, Number(skip) || 0);
  }

  @Post('views')
  createView(@Body() dto: SaveViewDto) {
    return this.service.saveView(dto);
  }

  @Put('views/:id')
  updateView(@Param('id', ParseIntPipe) id: number, @Body() dto: SaveViewDto) {
    return this.service.saveView(dto, id);
  }

  @Delete('views/:id')
  deleteView(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteView(id);
  }

  @Post('bulk/:objectType')
  bulkAction(
    @Param('objectType') objectType: string,
    @Body() dto: BulkActionDto,
  ) {
    return this.service.bulkAction(objectType, dto);
  }
}
