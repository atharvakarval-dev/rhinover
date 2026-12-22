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
    async () => {
      try {
        await this.handleStaleDealsCron();
      } catch {
        // Already logged in handleStaleDealsCron
      }
    },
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
    if (process.env.DISABLE_IN_PROCESS_CRONS === 'true') {
      this.logger.log(
        'In-process dashboard crons disabled (DISABLE_IN_PROCESS_CRONS=true)',
      );
      return;
    }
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

  async handleStaleDealsCron(): Promise<{ staleDealsCount: number }> {
    this.logger.log('Running stale deals detection...');
    try {
      const staleDealsCount =
        await this.dashboardService.countStaleDealsGlobal();
      this.logger.log(`Found ${staleDealsCount} stale deals`);
      return { staleDealsCount };
    } catch (error) {
      this.logger.error('Stale deals detection failed', error);
      throw error;
    }
  }
}
