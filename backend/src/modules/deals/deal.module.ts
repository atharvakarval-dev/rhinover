import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DealService } from './deal.service';
import { DealController } from './deal.controller';
import { DealCompanyController } from './deal-company.controller';
import { DealContactController } from './deal-contact.controller';
import { Deal } from './entities/deal.entity';
import { DealCompany } from './entities/deal-company.entity';
import { DealContact } from './entities/deal-contact.entity';
import { DealItem } from './entities/deal-item.entity';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { DealCompanyService } from './deal-company.service';
import { DealContactService } from './deal-contact.service';
import { NoteModule } from '../notes/note.module';
import { TaskModule } from '../tasks/task.module';
import { ActivityModule } from '../activites/activity.module';
import { EmailModule } from '../emails/email.module';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { CustomPropertyModule } from '../custom-properties/custom-property.module';
import { CurrencyModule } from '../currency/currency.module';
import { SlackModule } from '../slack/slack.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Deal,
      DealCompany,
      DealContact,
      DealItem,
      Company,
      Contact,
      Stage,
      Pipeline,
      OrganizationUser,
      RecordAssociation,
    ]),
    forwardRef(() => NoteModule),
    forwardRef(() => TaskModule),
    forwardRef(() => EmailModule),
    forwardRef(() => CurrencyModule),
    forwardRef(() => SlackModule),
    ActivityModule,
    CustomPropertyModule,
  ],
  controllers: [DealController, DealCompanyController, DealContactController],
  providers: [DealService, DealCompanyService, DealContactService],
  exports: [DealService],
})
export class DealModule {}
