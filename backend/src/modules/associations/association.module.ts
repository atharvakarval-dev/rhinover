import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealCompany } from '../deals/entities/deal-company.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { AssociationController } from './association.controller';
import { AssociationService } from './association.service';
import { RecordAssociation } from './entities/record-association.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      RecordAssociation,
      Contact,
      Company,
      Deal,
      DealCompany,
      DealContact,
    ]),
  ],
  controllers: [AssociationController],
  providers: [AssociationService],
  exports: [AssociationService],
})
export class AssociationModule {}
