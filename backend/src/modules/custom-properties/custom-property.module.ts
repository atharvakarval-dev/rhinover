import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CustomPropertyController } from './custom-property.controller';
import { CustomPropertyService } from './custom-property.service';
import { CustomProperty } from './entities/custom-property.entity';
import { CustomPropertyValue } from './entities/custom-property-value.entity';
import { PropertyGroup } from './entities/property-group.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      CustomProperty,
      CustomPropertyValue,
      PropertyGroup,
      Contact,
      Company,
      Deal,
      OrganizationUser,
    ]),
  ],
  controllers: [CustomPropertyController],
  providers: [CustomPropertyService],
  exports: [CustomPropertyService],
})
export class CustomPropertyModule {}
