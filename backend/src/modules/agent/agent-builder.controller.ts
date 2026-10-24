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
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { AgentBuilderService } from './agent-builder.service';
import {
  CreateAgentDefinitionDto,
  UpdateAgentDefinitionDto,
  CreateAgentVersionDto,
  CreateAgentTriggerDto,
  UpdateAgentTriggerDto,
  RunAgentDto,
} from './dto/agent-builder.dto';

@Controller('agent-builder')
@UseGuards(JwtAuthGuard)
export class AgentBuilderController {
  constructor(
    private readonly agentBuilderService: AgentBuilderService,
    private readonly cls: ClsService,
  ) {}

  private getContext(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  @Get('agents')
  async listAgents() {
    return this.agentBuilderService.listAgents(this.getContext().organizationId);
  }

  @Post('agents')
  async createAgent(@Body() dto: CreateAgentDefinitionDto) {
    const ctx = this.getContext();
    return this.agentBuilderService.createAgent(
      ctx.organizationId,
      ctx.id,
      dto,
    );
  }

  @Get('agents/:id')
  async getAgentById(@Param('id', ParseIntPipe) id: number) {
    return this.agentBuilderService.getAgentById(
      this.getContext().organizationId,
      id,
    );
  }

  @Put('agents/:id')
  async updateAgent(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAgentDefinitionDto,
  ) {
    return this.agentBuilderService.updateAgent(
      this.getContext().organizationId,
      id,
      dto,
    );
  }

  @Delete('agents/:id')
  async deleteAgent(@Param('id', ParseIntPipe) id: number) {
    return this.agentBuilderService.deleteAgent(
      this.getContext().organizationId,
      id,
    );
  }

  @Post('agents/:id/versions')
  async createVersion(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateAgentVersionDto,
  ) {
    const ctx = this.getContext();
    return this.agentBuilderService.createVersion(
      ctx.organizationId,
      id,
      ctx.id,
      dto,
    );
  }

  @Post('agents/:id/versions/:vId/deploy')
  async deployVersion(
    @Param('id', ParseIntPipe) id: number,
    @Param('vId', ParseIntPipe) vId: number,
  ) {
    return this.agentBuilderService.deployVersion(
      this.getContext().organizationId,
      id,
      vId,
    );
  }

  @Post('agents/:id/triggers')
  async createTrigger(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateAgentTriggerDto,
  ) {
    const ctx = this.getContext();
    return this.agentBuilderService.createTrigger(
      ctx.organizationId,
      id,
      ctx.id,
      dto,
    );
  }

  @Put('triggers/:tId')
  async updateTrigger(
    @Param('tId', ParseIntPipe) tId: number,
    @Body() dto: UpdateAgentTriggerDto,
  ) {
    return this.agentBuilderService.updateTrigger(
      this.getContext().organizationId,
      tId,
      dto,
    );
  }

  @Delete('triggers/:tId')
  async deleteTrigger(@Param('tId', ParseIntPipe) tId: number) {
    return this.agentBuilderService.deleteTrigger(
      this.getContext().organizationId,
      tId,
    );
  }

  @Post('agents/:id/run')
  async runAgent(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: RunAgentDto,
  ) {
    const ctx = this.getContext();
    return this.agentBuilderService.runAgent(
      ctx.organizationId,
      id,
      ctx.id,
      dto,
    );
  }

  @Get('agents/:id/runs')
  async getAgentRuns(
    @Param('id', ParseIntPipe) id: number,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? parseInt(limit, 10) : 20;
    return this.agentBuilderService.getAgentRuns(
      this.getContext().organizationId,
      id,
      parsedLimit,
    );
  }

  @Get('runs/:runId')
  async getRunDetails(@Param('runId', ParseIntPipe) runId: number) {
    return this.agentBuilderService.getRunDetails(
      this.getContext().organizationId,
      runId,
    );
  }
}
