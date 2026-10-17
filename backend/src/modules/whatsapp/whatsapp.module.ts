import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WhatsAppSettings } from './entities/whatsapp-settings.entity';
import { WhatsAppMessage } from './entities/whatsapp-message.entity';
import { WhatsAppTemplate } from './entities/whatsapp-template.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { ActivityModule } from '../activites/activity.module';
import { NotificationModule } from '../notifications/notification.module';
import { SlaModule } from '../sla/sla.module';
import { WhatsAppService } from './whatsapp.service';
import { WhatsAppController } from './whatsapp.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      WhatsAppSettings,
      WhatsAppMessage,
      WhatsAppTemplate,
      Lead,
      Deal,
      Contact,
      OrganizationUser,
    ]),
    ActivityModule,
    NotificationModule,
    SlaModule,
  ],
  controllers: [WhatsAppController],
  providers: [WhatsAppService],
  exports: [WhatsAppService],
})
export class WhatsAppModule {}
