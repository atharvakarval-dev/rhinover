import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { RecentlyViewedRecord } from './entities/recently-viewed.entity';
import { SavedView } from './entities/saved-view.entity';
import { RecordTag } from './entities/record-tag.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Lead } from '../leads/entities/lead.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { Product } from '../products/entities/product.entity';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Contact,
      Company,
      Deal,
      Lead,
      CallLog,
      Product,
      SavedView,
      RecentlyViewedRecord,
      RecordTag,
      OrganizationUser,
    ]),
  ],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
