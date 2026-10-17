import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { TwilioSettings } from './entities/twilio-settings.entity';
import { ExotelSettings } from './entities/exotel-settings.entity';
import { UserTelephony } from './entities/user-telephony.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { Lead } from '../leads/entities/lead.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { User } from '../users/entities/user.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { SlaModule } from '../sla/sla.module';
import { NotificationModule } from '../notifications/notification.module';
import { Deal } from '../deals/entities/deal.entity';
import { TelephonyService } from './telephony.service';
import { TelephonyController } from './telephony.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TwilioSettings,
      ExotelSettings,
      UserTelephony,
      CallLog,
      Lead,
      Deal,
      Contact,
      User,
      OrganizationUser,
    ]),
    SlaModule,
    NotificationModule,
  ],
  controllers: [TelephonyController],
  providers: [TelephonyService],
  exports: [TelephonyService],
})
export class TelephonyModule {}
