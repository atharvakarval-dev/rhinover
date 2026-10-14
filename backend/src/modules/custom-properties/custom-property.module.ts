import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CustomPropertyController } from './custom-property.controller';
import { CustomPropertyService } from './custom-property.service';
import { PropertyValidationService } from './property-validation.service';
import { CustomProperty } from './entities/custom-property.entity';
import { CustomPropertyValue } from './entities/custom-property-value.entity';
import {
  CustomPropertyCompanyValue,
  CustomPropertyContactValue,
  CustomPropertyDealValue,
  CustomPropertyLeadValue,
} from './entities/custom-property-record-value.entity';
import { CustomPropertyValueHistory } from './entities/custom-property-value-history.entity';
import { PropertyGroup } from './entities/property-group.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomProperty,
      CustomPropertyValue,
      CustomPropertyContactValue,
      CustomPropertyCompanyValue,
      CustomPropertyDealValue,
      CustomPropertyLeadValue,
      CustomPropertyValueHistory,
      PropertyGroup,
      Contact,
      Company,
      Deal,
      Lead,
      OrganizationUser,
    ]),
  ],
  controllers: [CustomPropertyController],
  providers: [CustomPropertyService, PropertyValidationService],
  exports: [CustomPropertyService],
})
export class CustomPropertyModule {}
