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
    ]),
  ],
  controllers: [SdkController],
  providers: [SdkService, SdkApiKeyGuard, SdkApiKeyStrategy],
})
export class SdkModule {}
