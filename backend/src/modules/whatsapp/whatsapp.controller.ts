import {
  Body,
  Controller,
  Get,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { WhatsAppService } from './whatsapp.service';
import { UpdateWhatsAppSettingsDto } from './dto/whatsapp-settings.dto';
import { SendWhatsAppMessageDto } from './dto/send-whatsapp-message.dto';
import { ListWhatsAppMessagesDto } from './dto/list-whatsapp-messages.dto';

@Controller('whatsapp')
export class WhatsAppController {
  constructor(private readonly whatsAppService: WhatsAppService) {}

  // ==================== AUTHENTICATED ENDPOINTS ====================

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  getSettings() {
    return this.whatsAppService.getSettings();
  }

  @Put('settings')
  @UseGuards(JwtAuthGuard)
  updateSettings(@Body() dto: UpdateWhatsAppSettingsDto) {
    return this.whatsAppService.updateSettings(dto);
  }

  @Post('messages')
  @UseGuards(JwtAuthGuard)
  sendMessage(@Body() dto: SendWhatsAppMessageDto) {
    return this.whatsAppService.sendMessage(dto);
  }

  @Get('messages')
  @UseGuards(JwtAuthGuard)
  listMessages(@Query() query: ListWhatsAppMessagesDto) {
    return this.whatsAppService.listMessages(query);
  }

  // ==================== PUBLIC META WEBHOOKS ====================

  @Get('webhook')
  verifyWebhook(
    @Query('hub.mode') mode?: string,
    @Query('hub.verify_token') token?: string,
    @Query('hub.challenge') challenge?: string,
  ) {
    return this.whatsAppService.verifyWebhookChallenge({
      'hub.mode': mode,
      'hub.verify_token': token,
      'hub.challenge': challenge,
    });
  }

  @Post('webhook')
  handleWebhook(@Body() payload: Record<string, any>) {
    return this.whatsAppService.handleWebhookPayload(payload);
  }
}
