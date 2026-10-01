import {
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ActivityService } from './activity.service';
import { ListActivityDto } from './dto/list-activity.dto';
import { plainToInstance } from 'class-transformer';
import { ListActivityResponseDto } from './dto/list-activity.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActivityTimelineService } from './activity-timeline.service';
import { ListTimelineDto } from './dto/list-timeline.dto';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { RecordFollowDto } from './dto/record-follow.dto';

@Controller('activities')
@UseGuards(JwtAuthGuard)
export class ActivityController {
  constructor(
    private readonly activityService: ActivityService,
    private readonly activityTimelineService: ActivityTimelineService,
  ) {}

  @Get('timeline')
  timeline(@Query() params: ListTimelineDto): Promise<unknown> {
    return this.activityTimelineService.list(params);
  }

  @Get('follows/status')
  followStatus(@Query() params: RecordFollowDto) {
    return this.activityTimelineService.getFollowStatus(params);
  }

  @Post('follows')
  follow(@Body() body: RecordFollowDto) {
    return this.activityTimelineService.follow(body);
  }

  @Delete('follows')
  unfollow(@Query() params: RecordFollowDto) {
    return this.activityTimelineService.unfollow(params);
  }

  @Post('interactions')
  createInteraction(@Body() body: CreateInteractionDto) {
    return this.activityService.createInteraction(body);
  }

  @Get()
  async findAll(@Query() params: ListActivityDto) {
    const listResponse = await this.activityService.findAll(params);
    return plainToInstance(ListActivityResponseDto, listResponse);
  }
}
