import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { AgentService } from './agent.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { DecideFactDto } from './dto/decide-fact.dto';
import { AgentChatDto } from './dto/agent-chat.dto';
import { ClarifyDto } from './dto/clarify.dto';
import { UpdateAiSettingsDto } from './dto/update-ai-settings.dto';
import { TestAiKeyDto } from './dto/test-ai-key.dto';
import { ExecuteActionDto } from './dto/execute-action.dto';

@Controller('agent')
@UseGuards(JwtAuthGuard)
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  @Get('settings')
  async getAiSettings() {
    return this.agentService.getAiSettings();
  }

  @Post('settings')
  async updateAiSettings(@Body() dto: UpdateAiSettingsDto) {
    return this.agentService.updateAiSettings(dto);
  }

  @Post('settings/test')
  async testAiKey(@Body() dto: TestAiKeyDto) {
    return this.agentService.testAiKey(dto);
  }

  @Get('leads/:id/brief')
  async getLeadBrief(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.getLeadBrief(id);
  }

  @Post('leads/:id/generate-brief')
  async generateLeadBrief(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.generateLeadBrief(id);
  }

  @Get('leads/:id/facts')
  async getLeadFacts(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.getLeadFacts(id);
  }

  @Post('facts/:id/decide')
  async decideFact(
    @Param('id', ParseIntPipe) factId: number,
    @Body() dto: DecideFactDto,
  ) {
    return this.agentService.decideFact(factId, dto);
  }

  @Get('leads/:id/chat')
  async getLeadChat(@Param('id', ParseIntPipe) id: number) {
    return this.agentService.getLeadChat(id);
  }

  @Post('leads/:id/chat')
  async chatWithLead(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AgentChatDto,
  ) {
    return this.agentService.chatWithLeadAgent(id, dto.message);
  }

  @Post('leads/:id/execute-action')
  async executeAction(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ExecuteActionDto,
  ) {
    return this.agentService.executeCrmAction(id, dto);
  }

  @Post('leads/:id/clarify')
  async clarify(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ClarifyDto,
  ) {
    return this.agentService.answerClarification(id, dto);
  }

  // --- Universal Polymorphic Record Routes (Leads, Contacts, Companies, Deals) ---

  @Get('records/:recordType/:id/brief')
  async getRecordBrief(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.agentService.getRecordBrief(recordType, id);
  }

  @Post('records/:recordType/:id/generate-brief')
  async generateRecordBrief(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.agentService.generateRecordBrief(recordType, id);
  }

  @Get('records/:recordType/:id/facts')
  async getRecordFacts(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.agentService.getRecordFacts(recordType, id);
  }

  @Get('records/:recordType/:id/chat')
  async getRecordChat(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.agentService.getRecordChat(recordType, id);
  }

  @Post('records/:recordType/:id/chat')
  async chatWithRecord(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AgentChatDto,
  ) {
    return this.agentService.chatWithRecordAgent(recordType, id, dto.message);
  }

  @Post('records/:recordType/:id/execute-action')
  async executeRecordAction(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ExecuteActionDto,
  ) {
    return this.agentService.executeRecordCrmAction(recordType, id, dto);
  }

  @Post('records/:recordType/:id/clarify')
  async clarifyRecord(
    @Param('recordType') recordType: 'lead' | 'contact' | 'company' | 'deal',
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ClarifyDto,
  ) {
    return this.agentService.answerRecordClarification(recordType, id, dto);
  }
}
