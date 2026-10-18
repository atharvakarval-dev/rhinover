import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';
import { LeadSyncService } from './lead-sync.service';
import { ConnectFacebookPageDto } from './dto/connect-facebook-page.dto';
import { SaveFacebookLeadFormDto } from './dto/save-facebook-form.dto';
import { ListLeadSyncLogsDto } from './dto/list-lead-sync-logs.dto';

@Controller('lead-sync')
export class LeadSyncController {
  constructor(private readonly leadSyncService: LeadSyncService) {}

  // ==================== AUTHENTICATED ENDPOINTS ====================

  @Get('pages')
  @UseGuards(JwtAuthGuard)
  getPages() {
    return this.leadSyncService.getPages();
  }

  @Post('pages')
  @UseGuards(JwtAuthGuard)
  connectPage(@Body() dto: ConnectFacebookPageDto) {
    return this.leadSyncService.connectPage(dto);
  }

  @Delete('pages/:id')
  @UseGuards(JwtAuthGuard)
  deletePage(@Param('id', ParseIntPipe) id: number) {
    return this.leadSyncService.deletePage(id);
  }

  @Get('pages/:pageId/forms-from-meta')
  @UseGuards(JwtAuthGuard)
  fetchFormsFromMeta(@Param('pageId') pageId: string) {
    return this.leadSyncService.fetchFormsFromMeta(pageId);
  }

  @Get('forms')
  @UseGuards(JwtAuthGuard)
  getForms() {
    return this.leadSyncService.getForms();
  }

  @Post('forms')
  @UseGuards(JwtAuthGuard)
  saveForm(@Body() dto: SaveFacebookLeadFormDto) {
    return this.leadSyncService.saveForm(dto);
  }

  @Delete('forms/:id')
  @UseGuards(JwtAuthGuard)
  deleteForm(@Param('id', ParseIntPipe) id: number) {
    return this.leadSyncService.deleteForm(id);
  }

  @Post('forms/:formId/sync')
  @UseGuards(JwtAuthGuard)
  manualSyncFormLeads(@Param('formId') formId: string) {
    return this.leadSyncService.manualSyncFormLeads(formId);
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  getLogs(@Query() query: ListLeadSyncLogsDto) {
    return this.leadSyncService.getLogs(query);
  }

  @Post('logs/:id/retry')
  @UseGuards(JwtAuthGuard)
  retrySync(@Param('id', ParseIntPipe) id: number) {
    return this.leadSyncService.retryFailedSync(id);
  }

  // ==================== PUBLIC META WEBHOOKS ====================

  @Public()
  @Get('facebook/webhook')
  verifyWebhook(
    @Query('hub.mode') mode?: string,
    @Query('hub.verify_token') token?: string,
    @Query('hub.challenge') challenge?: string,
  ) {
    return this.leadSyncService.verifyWebhookChallenge({
      'hub.mode': mode,
      'hub.verify_token': token,
      'hub.challenge': challenge,
    });
  }

  @Public()
  @Post('facebook/webhook')
  handleWebhook(@Body() payload: Record<string, any>) {
    return this.leadSyncService.handleWebhookPayload(payload);
  }
}
