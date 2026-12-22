import {
  Injectable,
  Logger,
  OnModuleDestroy,
  OnModuleInit,
} from '@nestjs/common';
import * as cron from 'node-cron';
import { SlaService } from './sla.service';

@Injectable()
export class SlaCronService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SlaCronService.name);
  private running = false;
  private readonly task = cron.schedule('* * * * *', () => this.run());

  constructor(private readonly slaService: SlaService) {}

  onModuleInit() {
    if (process.env.DISABLE_IN_PROCESS_CRONS === 'true') {
      this.logger.log(
        'In-process SLA cron disabled (DISABLE_IN_PROCESS_CRONS=true)',
      );
      return;
    }
    this.task.start();
    this.logger.log('SLA breach detection cron started (every minute)');
  }

  onModuleDestroy() {
    this.task.stop();
  }

  async runOnce(): Promise<{
    leadBreaches: number;
    stageDwellBreaches: number;
    skipped?: boolean;
  }> {
    if (this.running) {
      return { leadBreaches: 0, stageDwellBreaches: 0, skipped: true }; // prevent overlapping runs
    }
    this.running = true;
    try {
      const leadBreaches = await this.slaService.checkBreaches();
      const stageDwellBreaches = await this.slaService.checkStageDwellBreaches();
      return { leadBreaches, stageDwellBreaches };
    } catch (error) {
      this.logger.error(`SLA breach check failed: ${error.message}`);
      throw error;
    } finally {
      this.running = false;
    }
  }

  private async run() {
    try {
      await this.runOnce();
    } catch {
      // Already logged in runOnce
    }
  }
}
