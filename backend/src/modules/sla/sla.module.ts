import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SlaPolicy } from './entities/sla-policy.entity';
import { Lead } from '../leads/entities/lead.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Deal } from '../deals/entities/deal.entity';
import { NotificationModule } from '../notifications/notification.module';
import { SlaService } from './sla.service';
import { SlaController } from './sla.controller';
import { SlaCronService } from './sla-cron.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([SlaPolicy, Lead, OrganizationUser, Deal]),
    NotificationModule,
  ],
  controllers: [SlaController],
  providers: [SlaService, SlaCronService],
  exports: [SlaService, SlaCronService],
})
export class SlaModule {}
