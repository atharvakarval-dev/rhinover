import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  UseGuards,
} from '@nestjs/common';
import { SdkService } from './sdk.service';
import { SdkApiKeyGuard } from './guards/sdk-api-key.guard';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SubmitDealDto } from './dto/sdk-deal.dto';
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
}
