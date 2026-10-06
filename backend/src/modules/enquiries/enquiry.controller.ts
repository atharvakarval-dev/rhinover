import {
  Body,
  Controller,
  HttpCode,
  Post,
  ServiceUnavailableException,
} from '@nestjs/common';
import { CreateEnquiryDto } from './dto/create-enquiry.dto';
import { EnquiryService } from './enquiry.service';

@Controller('enquiries')
export class EnquiryController {
  constructor(private readonly enquiryService: EnquiryService) {}

  @Post()
  @HttpCode(200)
  async create(@Body() enquiry: CreateEnquiryDto) {
    const result = await this.enquiryService.send(enquiry);
    if ('error' in result) {
      throw new ServiceUnavailableException(
        'Unable to send your enquiry right now.',
      );
    }
    return { message: 'Your enquiry has been sent.' };
  }
}
