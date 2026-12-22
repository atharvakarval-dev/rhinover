import { Controller, Post, UseGuards } from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { CronService as DashboardCronService } from '../dashboard/cron.service';
import { SlaCronService } from '../sla/sla-cron.service';
import { CronSecretGuard } from './cron-secret.guard';

@Controller('cron')
@Public()
@UseGuards(CronSecretGuard)
export class CronController {
  constructor(
    private readonly slaCronService: SlaCronService,
    private readonly dashboardCronService: DashboardCronService,
  ) {}

  @Post('sla-check')
  async runSlaCheck() {
    const result = await this.slaCronService.runOnce();
    return {
      ok: true,
      ...result,
      ranAt: new Date().toISOString(),
    };
  }

  @Post('stale-deals')
  async runStaleDeals() {
    const result = await this.dashboardCronService.handleStaleDealsCron();
    return {
      ok: true,
      ...result,
      ranAt: new Date().toISOString(),
    };
  }
}
