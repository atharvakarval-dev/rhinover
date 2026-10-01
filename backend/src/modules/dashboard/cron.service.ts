import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as cron from 'node-cron';
import { DashboardService } from './dashboard.service';

@Injectable()
export class CronService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(CronService.name);
  private readonly task = cron.schedule(
    '0 0 2 * * *',
    () => this.handleStaleDealsCron(),
    {
      timezone: 'UTC',
    },
  );

  constructor(private readonly dashboardService: DashboardService) {}

  onModuleInit() {
    this.task.start();
    this.logger.log('Stale deals cron job started');
  }

  onModuleDestroy() {
    this.task.stop();
  }

  async handleStaleDealsCron() {
    this.logger.log('Running stale deals detection...');
    try {
      const deals = await this.dashboardService.getStaleDeals();
      this.logger.log(`Found ${deals.length} stale deals`);
    } catch (error) {
      this.logger.error('Stale deals detection failed', error);
    }
  }
}
