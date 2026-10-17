import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { SlaService } from './sla.service';
import { CreateSlaPolicyDto, UpdateSlaPolicyDto } from './dto/sla-policy.dto';

@Controller('sla')
@UseGuards(JwtAuthGuard)
export class SlaController {
  constructor(private readonly slaService: SlaService) {}

  @Get('policies')
  listPolicies() {
    return this.slaService.listPolicies();
  }

  @Post('policies')
  createPolicy(@Body() dto: CreateSlaPolicyDto) {
    return this.slaService.createPolicy(dto);
  }

  @Patch('policies/:id')
  updatePolicy(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSlaPolicyDto,
  ) {
    return this.slaService.updatePolicy(id, dto);
  }

  @Delete('policies/:id')
  removePolicy(@Param('id', ParseIntPipe) id: number) {
    return this.slaService.removePolicy(id);
  }

  @Get('stats')
  stats(@Query('days') days?: string) {
    const n = Number(days);
    return this.slaService.stats(Number.isFinite(n) && n > 0 ? Math.min(n, 365) : 30);
  }

  @Get('at-risk')
  atRisk(@Query('limit') limit?: string) {
    const n = Number(limit);
    return this.slaService.atRisk(Number.isFinite(n) && n > 0 ? Math.min(n, 100) : 20);
  }

  @Get('leads/:leadId')
  leadSnapshot(@Param('leadId', ParseIntPipe) leadId: number) {
    return this.slaService.leadSlaSnapshot(leadId);
  }

  @Post('leads/:leadId/first-response')
  manualFirstResponse(@Param('leadId', ParseIntPipe) leadId: number) {
    return this.slaService.manualFirstResponse(leadId);
  }

  @Get('stagnant-deals')
  stagnantDeals(@Query('limit') limit?: string) {
    const n = Number(limit);
    return this.slaService.getStagnantDeals(
      Number.isFinite(n) && n > 0 ? Math.min(n, 100) : 50,
    );
  }

  @Post('check-stage-dwell-breaches')
  checkStageDwellBreaches() {
    return this.slaService.checkStageDwellBreaches();
  }
}
