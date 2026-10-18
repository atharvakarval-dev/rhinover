import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Lead } from './entities/lead.entity';
import { LeadService } from './lead.service';
import { LeadController } from './lead.controller';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { ActivityModule } from '../activites/activity.module';
import { CustomPropertyModule } from '../custom-properties/custom-property.module';
import { TerritoryModule } from '../territories/territory.module';
import { SlaModule } from '../sla/sla.module';
import { SdkModule } from '../sdk/sdk.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Lead,
      Deal,
      Contact,
      Company,
      Pipeline,
      Stage,
      OrganizationUser,
    ]),
    ActivityModule,
    CustomPropertyModule,
    TerritoryModule,
    SlaModule,
    SdkModule,
  ],
  controllers: [LeadController],
  providers: [LeadService],
  exports: [LeadService],
})
export class LeadModule {}
