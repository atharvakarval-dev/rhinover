import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { CronService } from './cron.service';
import { DashboardAnalyticsService } from './dashboard-analytics.service';
import { GoalsService } from './goals.service';
import { Goal } from './entities/goal.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Task } from '../tasks/entities/task.entity';
import { User } from '../users/entities/user.entity';
import { Lead } from '../leads/entities/lead.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';

@Module({
  controllers: [DashboardController],
  providers: [DashboardService, DashboardAnalyticsService, GoalsService, CronService],
  imports: [TypeOrmModule.forFeature([Goal, Deal, Contact, Company, Stage, Pipeline, Task, User, Lead, CallLog])],
  exports: [DashboardService, GoalsService, CronService],
})
export class DashboardModule {}
