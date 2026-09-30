import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  UseGuards,
  Put,
  Delete,
  ParseIntPipe,
  Query,
  UsePipes,
} from '@nestjs/common';
import { SenderDomainService } from './sender-domain.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { CreateSenderDomainDto } from './dto/create-sender-domain.dto';
import { CreateSenderDomainResponseDto } from './dto/create-sender-domain.response.dto';
import { ListSenderDomainDto } from './dto/list-sender-domain.dto';
import { ListSenderDomainResponseDto } from './dto/list-sender-domain.response.dto';
import { SenderDomainResponseDto } from './dto/sender-domain.response.dto';
import { RemoveSenderDomainResponseDto } from './dto/remove-sender-domain.response.dto';
import { NormalizeDomainPipe } from './pipes/normalize-domain.pipe';

@Controller('sender-domains')
@UseGuards(JwtAuthGuard)
export class SenderDomainController {
  constructor(private readonly senderDomainService: SenderDomainService) {}

  @Post()
  @UsePipes(NormalizeDomainPipe)
  async create(@Body() body: CreateSenderDomainDto) {
    const createSenderDomainResponse = await this.senderDomainService.create(
      body,
    );
    return plainToInstance(
      CreateSenderDomainResponseDto,
      createSenderDomainResponse,
    );
  }

  @Get()
  async findAll(@Query() params: ListSenderDomainDto) {
    const listResponse = await this.senderDomainService.findAll(params);
    return plainToInstance(ListSenderDomainResponseDto, listResponse);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const senderDomain = await this.senderDomainService.findOne(id);
    return plainToInstance(SenderDomainResponseDto, senderDomain);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    const removeSenderDomainResponse = await this.senderDomainService.remove(
      id,
    );
    return plainToInstance(
      RemoveSenderDomainResponseDto,
      removeSenderDomainResponse,
    );
  }
}
