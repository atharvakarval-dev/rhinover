import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { SdkService } from './sdk.service';
import { SdkApiKeyGuard } from './guards/sdk-api-key.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitDealDto } from './dto/sdk-deal.dto';
import { TrackEventsDto } from './dto/track-events.dto';
import { Public } from '../../common/decorators/public.decorator';
import { plainToInstance } from 'class-transformer';
import { GetConfigResponseDto } from './dto/get-config.response.dto';
import { SubmitDealResponseDto } from './dto/submit-deal.response.dto';
import { GenerateApiKeyResponseDto } from './dto/generate-api-key.response.dto';

@Controller('sdk')
export class SdkController {
  constructor(private readonly sdkService: SdkService) {}

  @Post('api-keys')
  @UseGuards(JwtAuthGuard)
  async generateApiKey() {
    const response = await this.sdkService.generateApiKey();
    return plainToInstance(GenerateApiKeyResponseDto, response);
  }

  @Get('api-keys')
  @UseGuards(JwtAuthGuard)
  async getApiKeys() {
    return await this.sdkService.getApiKeys();
  }

  @Public()
  @Get('config')
  @UseGuards(SdkApiKeyGuard)
  getConfig() {
    const config = this.sdkService.getConfig();
    return plainToInstance(GetConfigResponseDto, config);
  }

  @Public()
  @Post('deals')
  @HttpCode(200)
  @UseGuards(SdkApiKeyGuard)
  async submitDeal(@Body() body: SubmitDealDto) {
    const response = await this.sdkService.submitDeal(body);
    return plainToInstance(SubmitDealResponseDto, response);
  }

  @Public()
  @Get('tracker.js')
  getTrackerScript(@Res() res: Response) {
    const script = this.sdkService.getTrackerScript();
    res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.setHeader('Access-Control-Allow-Origin', '*');
    return res.send(script);
  }

  @Public()
  @Post('events')
  @HttpCode(200)
  @UseGuards(SdkApiKeyGuard)
  async trackEvents(@Body() body: TrackEventsDto) {
    return await this.sdkService.trackEvents(body);
  }

  @Get('leads/:id/journey')
  @UseGuards(JwtAuthGuard)
  async getLeadJourney(@Param('id', ParseIntPipe) id: number) {
    return await this.sdkService.getLeadJourney(id);
  }

  @Post('retention/cleanup')
  @UseGuards(JwtAuthGuard)
  async cleanupRetention() {
    return await this.sdkService.cleanupRetention();
  }
}
