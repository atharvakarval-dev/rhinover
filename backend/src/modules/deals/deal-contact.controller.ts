import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  Delete,
  Put,
} from '@nestjs/common';
import { DealContactService } from './deal-contact.service';
import { AssignContactDto } from './dto/assign-contact.dto';
import { AssignContactResponseDto } from './dto/assign-contact.response.dto';
import { RemoveContactResponseDto } from './dto/remove-contact.response.dto';
import {
  UpdateDealContactDto,
  UpdateDealContactResponseDto,
} from './dto/update-deal-contact.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';

@Controller('deals')
@UseGuards(JwtAuthGuard)
export class DealContactController {
  constructor(private readonly dealContactService: DealContactService) {}

  @Post(':id/contacts/assign')
  async assignContacts(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignContactDto,
  ) {
    const assignContactsResponse = await this.dealContactService.assignContacts(
      id,
      body.contactIds,
    );
    return plainToInstance(AssignContactResponseDto, assignContactsResponse);
  }

  @Delete(':id/contacts/:contactId')
  async removeContact(
    @Param('id', ParseIntPipe) id: number,
    @Param('contactId', ParseIntPipe) contactId: number,
  ) {
    const removeContactResponse = await this.dealContactService.removeContact(
      id,
      contactId,
    );
    return plainToInstance(RemoveContactResponseDto, removeContactResponse);
  }

  @Put(':id/contacts/:contactId')
  async updateContactRole(
    @Param('id', ParseIntPipe) id: number,
    @Param('contactId', ParseIntPipe) contactId: number,
    @Body() body: UpdateDealContactDto,
  ) {
    const response = await this.dealContactService.updateContactRole(
      id,
      contactId,
      body,
    );
    return plainToInstance(UpdateDealContactResponseDto, response);
  }
}
