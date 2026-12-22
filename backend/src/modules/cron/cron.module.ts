import { Module } from '@nestjs/common';
import { DashboardModule } from '../dashboard/dashboard.module';
import { SlaModule } from '../sla/sla.module';
import { CronController } from './cron.controller';
import { CronSecretGuard } from './cron-secret.guard';

@Module({
  imports: [SlaModule, DashboardModule],
  controllers: [CronController],
  providers: [CronSecretGuard],
})
export class CronModule {}
