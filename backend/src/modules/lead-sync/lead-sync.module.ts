import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FacebookPage } from './entities/facebook-page.entity';
import { FacebookLeadForm } from './entities/facebook-lead-form.entity';
import { LeadSyncLog } from './entities/lead-sync-log.entity';
import { Lead } from '../leads/entities/lead.entity';
import { LeadSyncController } from './lead-sync.controller';
import { LeadSyncService } from './lead-sync.service';
import { ActivityModule } from '../activites/activity.module';
import { NotificationModule } from '../notifications/notification.module';
import { SlaModule } from '../sla/sla.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      FacebookPage,
      FacebookLeadForm,
      LeadSyncLog,
      Lead,
    ]),
    ActivityModule,
    NotificationModule,
    SlaModule,
  ],
  controllers: [LeadSyncController],
  providers: [LeadSyncService],
  exports: [LeadSyncService],
})
export class LeadSyncModule {}
