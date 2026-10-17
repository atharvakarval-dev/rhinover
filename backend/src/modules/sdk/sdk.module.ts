import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SdkApiKey } from './entities/sdk-api-key.entity';
import { SdkApiKeyGuard } from './guards/sdk-api-key.guard';
import { SdkController } from './sdk.controller';
import { SdkService } from './sdk.service';
import { Contact } from '../contacts/entities/contact.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Lead } from '../leads/entities/lead.entity';
import { TerritoryModule } from '../territories/territory.module';
import { SlaModule } from '../sla/sla.module';
import { WhatsAppModule } from '../whatsapp/whatsapp.module';
import { NotificationModule } from '../notifications/notification.module';
import { SdkApiKeyStrategy } from './guards/sdk-api-key.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      SdkApiKey,
      Contact,
      Pipeline,
      Deal,
      DealContact,
      OrganizationUser,
      Lead,
    ]),
    TerritoryModule,
    SlaModule,
    WhatsAppModule,
    NotificationModule,
  ],
  controllers: [SdkController],
  providers: [SdkService, SdkApiKeyGuard, SdkApiKeyStrategy],
})
export class SdkModule {}
