import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { Company } from './entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { NoteModule } from '../notes/note.module';
import { TaskModule } from '../tasks/task.module';
import { EmailModule } from '../emails/email.module';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CustomPropertyModule } from '../custom-properties/custom-property.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, Deal, OrganizationUser]),
    CustomPropertyModule,
    forwardRef(() => NoteModule),
    forwardRef(() => TaskModule),
    forwardRef(() => EmailModule),
  ],
  controllers: [CompanyController],
  providers: [CompanyService],
  exports: [CompanyService],
})
export class CompanyModule {}
