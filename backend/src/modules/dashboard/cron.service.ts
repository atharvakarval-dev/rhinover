import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as cron from 'node-cron';
import { DataSource } from 'typeorm';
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
  private readonly dbPingTask = cron.schedule('*/2 * * * *', () =>
    this.handleDbPing(),
  );

  constructor(
    private readonly dashboardService: DashboardService,
    private readonly dataSource: DataSource,
  ) {}

  onModuleInit() {
    this.task.start();
    this.dbPingTask.start();
    this.logger.log('Stale deals and DB keepalive cron jobs started');
  }

  onModuleDestroy() {
    this.task.stop();
    this.dbPingTask.stop();
  }

  async handleDbPing() {
    try {
      if (this.dataSource.isInitialized) {
        await this.dataSource.query('SELECT 1');
      }
    } catch (error) {
      this.logger.warn(`DB keepalive ping failed: ${error.message}`);
    }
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
