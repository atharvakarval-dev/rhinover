import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import type { Request } from 'express';
import { ActivityService } from './activity.service';
import { ListActivityDto } from './dto/list-activity.dto';
import { plainToInstance } from 'class-transformer';
import { ListActivityResponseDto } from './dto/list-activity.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ActivityTimelineService } from './activity-timeline.service';
import { ListTimelineDto } from './dto/list-timeline.dto';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { RecordFollowDto } from './dto/record-follow.dto';
import { TrackableType } from './enums/trackable-type.enum';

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

  private extractFollowParams(req: Request): RecordFollowDto {
    const rawType = (req.query?.trackableType || (req.body as any)?.trackableType) as TrackableType;
    const rawId = req.query?.trackableId || (req.body as any)?.trackableId;

    if (!rawType || !Object.values(TrackableType).includes(rawType)) {
      throw new BadRequestException(
        `Invalid or missing trackableType. Valid types: ${Object.values(TrackableType).join(', ')}`,
      );
    }

    const trackableId = Number(rawId);
    if (!rawId || isNaN(trackableId) || trackableId <= 0 || !Number.isInteger(trackableId)) {
      throw new BadRequestException('trackableId must be a positive integer');
    }

    return {
      trackableType: rawType,
      trackableId,
    };
  }

  @Get('follows/status')
  followStatus(@Req() req: Request) {
    return this.activityTimelineService.getFollowStatus(
      this.extractFollowParams(req),
    );
  }

  @Post('follows')
  follow(@Req() req: Request) {
    return this.activityTimelineService.follow(this.extractFollowParams(req));
  }

  @Delete('follows')
  unfollow(@Req() req: Request) {
    return this.activityTimelineService.unfollow(this.extractFollowParams(req));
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
