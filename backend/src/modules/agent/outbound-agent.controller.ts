import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Query,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { OutboundAgentService } from './outbound-agent.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { AddProspectsDto } from './dto/add-prospects.dto';
import { ProcessReplyDto } from './dto/process-reply.dto';

@Controller('agent/outbound')
@UseGuards(JwtAuthGuard)
export class OutboundAgentController {
  constructor(private readonly outboundService: OutboundAgentService) {}

  @Get('campaigns')
  async listCampaigns() {
    return this.outboundService.listCampaigns();
  }

  @Post('campaigns')
  async createCampaign(@Body() dto: CreateCampaignDto) {
    return this.outboundService.createCampaign(dto);
  }

  @Get('campaigns/:id')
  async getCampaign(@Param('id', ParseIntPipe) id: number) {
    return this.outboundService.getCampaign(id);
  }

  @Post('campaigns/:id/prospects')
  async addProspects(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AddProspectsDto,
  ) {
    return this.outboundService.addProspects(id, dto);
  }

  @Post('campaigns/:id/profile')
  async profileProspects(@Param('id', ParseIntPipe) id: number) {
    return this.outboundService.profileProspects(id);
  }

  @Post('campaigns/:id/generate-sequences')
  async generateSequences(@Param('id', ParseIntPipe) id: number) {
    return this.outboundService.generateSequences(id);
  }

  @Get('outbox')
  async getOutbox(@Query('campaignId') campaignId?: string) {
    const parsedId = campaignId ? parseInt(campaignId, 10) : undefined;
    return this.outboundService.getOutbox(parsedId);
  }

  @Post('outbox/:id/approve')
  async approveDraft(@Param('id', ParseIntPipe) id: number) {
    return this.outboundService.approveDraft(id);
  }

  @Post('outbox/:id/reject')
  async rejectDraft(@Param('id', ParseIntPipe) id: number) {
    return this.outboundService.rejectDraft(id);
  }

  @Post('outbox/approve-all')
  async approveAllDrafts(@Query('campaignId') campaignId?: string) {
    const parsedId = campaignId ? parseInt(campaignId, 10) : undefined;
    return this.outboundService.approveAllDrafts(parsedId);
  }

  @Post('send-due')
  async sendDueDrafts() {
    return this.outboundService.sendDueDrafts();
  }

  @Post('process-reply')
  async processReply(@Body() dto: ProcessReplyDto) {
    return this.outboundService.processReply(dto);
  }
}
