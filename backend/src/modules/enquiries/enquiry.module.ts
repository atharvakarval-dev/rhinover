import { Module } from '@nestjs/common';
import { EmailModule } from '../../shared/email/email.module';
import { EnquiryController } from './enquiry.controller';
import { EnquiryService } from './enquiry.service';

@Module({
  imports: [EmailModule],
  controllers: [EnquiryController],
  providers: [EnquiryService],
})
export class EnquiryModule {}
