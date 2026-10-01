import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CalendlyController } from './calendly/calendly.controller';
import { CalendlyService } from './calendly/calendly.service';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Activity } from '../activites/entities/activity.entity';
import { ActivityModule } from '../activites/activity.module';
import { NotificationModule } from '../notifications/notification.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Contact,
      Company,
      Deal,
      Pipeline,
      Stage,
      OrganizationUser,
      Activity,
    ]),
    ActivityModule,
    NotificationModule,
  ],
  controllers: [CalendlyController],
  providers: [CalendlyService],
})
export class IntegrationsModule {}
