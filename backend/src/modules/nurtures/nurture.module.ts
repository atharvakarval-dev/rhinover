import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NurtureController } from './nurture.controller';
import { NurtureService } from './nurture.service';
import { NurtureEnrollment } from './entities/nurture-enrollment.entity';
import { ContactModule } from '../contacts/contact.module';
import { CompanyModule } from '../companies/company.module';
import { DealModule } from '../deals/deal.module';
import { UserModule } from '../users/user.module';
import { ActivityModule } from '../activites/activity.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([NurtureEnrollment]),
    forwardRef(() => ContactModule),
    forwardRef(() => CompanyModule),
    forwardRef(() => DealModule),
    forwardRef(() => UserModule),
    forwardRef(() => ActivityModule),
  ],
  controllers: [NurtureController],
  providers: [NurtureService],
  exports: [NurtureService],
})
export class NurtureModule {}
