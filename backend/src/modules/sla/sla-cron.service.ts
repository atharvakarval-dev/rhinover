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
    this.task.start();
    this.logger.log('SLA breach detection cron started (every minute)');
  }

  onModuleDestroy() {
    this.task.stop();
  }

  private async run() {
    if (this.running) return; // prevent overlapping runs
    this.running = true;
    try {
      await this.slaService.checkBreaches();
      await this.slaService.checkStageDwellBreaches();
    } catch (error) {
      this.logger.error(`SLA breach check failed: ${error.message}`);
    } finally {
      this.running = false;
    }
  }
}
