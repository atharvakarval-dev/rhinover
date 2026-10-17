import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Response } from 'express';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { TelephonyService } from './telephony.service';
import { UpdateTwilioSettingsDto } from './dto/twilio-settings.dto';
import {
  UpdateExotelSettingsDto,
  InitiateExotelCallDto,
} from './dto/exotel-settings.dto';

@Controller('telephony')
export class TelephonyController {
  constructor(private readonly telephonyService: TelephonyService) {}

  // ==================== AUTHENTICATED ENDPOINTS ====================

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  getSettings() {
    return this.telephonyService.getSettings();
  }

  @Put('settings')
  @UseGuards(JwtAuthGuard)
  updateSettings(@Body() dto: UpdateTwilioSettingsDto) {
    return this.telephonyService.updateSettings(dto);
  }

  @Post('token')
  @UseGuards(JwtAuthGuard)
  generateToken() {
    return this.telephonyService.generateVoiceToken();
  }

  @Patch('calls/:callSid/notes')
  @UseGuards(JwtAuthGuard)
  updateNotes(
    @Param('callSid') callSid: string,
    @Body('notes') notes: string,
  ) {
    return this.telephonyService.updateCallNotes(callSid, notes);
  }

  @Get('lookup')
  @UseGuards(JwtAuthGuard)
  lookup(@Query('phone') phone: string) {
    return this.telephonyService.lookup(phone);
  }

  // ==================== EXOTEL TELEPHONY ====================

  @Get('exotel/settings')
  @UseGuards(JwtAuthGuard)
  getExotelSettings() {
    return this.telephonyService.getExotelSettings();
  }

  @Put('exotel/settings')
  @UseGuards(JwtAuthGuard)
  updateExotelSettings(@Body() dto: UpdateExotelSettingsDto) {
    return this.telephonyService.updateExotelSettings(dto);
  }

  @Post('exotel/call')
  @UseGuards(JwtAuthGuard)
  initiateExotelCall(@Body() dto: InitiateExotelCallDto) {
    return this.telephonyService.initiateExotelCall(dto);
  }

  @Post('exotel/callback')
  async handleExotelCallback(
    @Body() body: Record<string, any>,
    @Res() res: Response,
  ) {
    await this.telephonyService.handleExotelWebhook(body);
    res.status(200).send({ status: 'ok' });
  }

  // ==================== PUBLIC TWILIO WEBHOOKS ====================

  @Post('webhooks/voice')
  async handleVoiceWebhook(
    @Body() body: Record<string, any>,
    @Headers('host') host: string,
    @Res() res: Response,
  ) {
    const xml = await this.telephonyService.handleOutboundTwiML(body, host);
    res.type('text/xml').send(xml);
  }

  @Post('webhooks/incoming')
  async handleIncomingWebhook(
    @Body() body: Record<string, any>,
    @Headers('host') host: string,
    @Res() res: Response,
  ) {
    const xml = await this.telephonyService.handleIncomingTwiML(body, host);
    res.type('text/xml').send(xml);
  }

  @Post('webhooks/status')
  async handleStatusWebhook(
    @Body() body: Record<string, any>,
    @Res() res: Response,
  ) {
    await this.telephonyService.handleStatusCallback(body);
    res.status(200).send('<Response></Response>');
  }

  @Post('webhooks/recording')
  async handleRecordingWebhook(
    @Body() body: Record<string, any>,
    @Res() res: Response,
  ) {
    await this.telephonyService.handleRecordingCallback(body);
    res.status(200).send('<Response></Response>');
  }
}
