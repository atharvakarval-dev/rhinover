import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { CronService } from './cron.service';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Stage } from '../pipelines/entities/stage.entity';

@Module({
  controllers: [DashboardController],
  providers: [DashboardService, CronService],
  imports: [
    TypeOrmModule.forFeature([Deal, Contact, Company, Stage]),
  ],
})
export class DashboardModule {}
