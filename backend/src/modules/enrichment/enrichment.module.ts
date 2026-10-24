import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { CompanyEnrichment } from './entities/company-enrichment.entity';
import { EnrichmentTask } from './entities/enrichment-task.entity';
import { EnrichmentService } from './enrichment.service';
import { EnrichmentController } from './enrichment.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Company,
      Contact,
      CompanyEnrichment,
      EnrichmentTask,
    ]),
  ],
  providers: [EnrichmentService],
  controllers: [EnrichmentController],
  exports: [EnrichmentService],
})
export class EnrichmentModule {}
