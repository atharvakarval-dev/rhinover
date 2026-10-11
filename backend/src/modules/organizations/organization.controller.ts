import {
  Controller,
  Post,
  Body,
  Get,
  Param,
  Put,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { CreateOrganizationResponseDto } from './dto/create-organization.response.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { UpdateOrganizationResponseDto } from './dto/update-organization.response.dto';
import { GetMyOrganizationsResponseDto } from './dto/get-my-organizations.response.dto';
import { OrganizationResponseDto } from './dto/organization.response.dto';
import { SetDefaultResponseDto } from './dto/set-default.response.dto';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';

@Controller('organizations')
@UseGuards(JwtAuthGuard)
export class OrganizationController {
  constructor(private readonly organizationService: OrganizationService) {}

  @Post()
  async create(@Body() body: CreateOrganizationDto) {
    const createResponse = await this.organizationService.create(body);
    return plainToInstance(CreateOrganizationResponseDto, createResponse);
  }

  @Get('me')
  async getMyOrganizations(@Request() req: { user?: CurrentUserContext }) {
    const userId = req?.user?.id;
    const organizations = await this.organizationService.getOrganizationsByUserId(userId);
    return plainToInstance(GetMyOrganizationsResponseDto, { organizations });
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const organization = await this.organizationService.findOne(id);
    return plainToInstance(OrganizationResponseDto, organization);
  }

  @Put(':id')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateOrganizationDto,
  ) {
    const updateResponse = await this.organizationService.update(id, body);
    return plainToInstance(UpdateOrganizationResponseDto, updateResponse);
  }

  @Put(':id/set-default')
  async setDefault(@Param('id', ParseIntPipe) id: number) {
    const setDefaultResponse =
      await this.organizationService.setDefaultOrganization(id);
    return plainToInstance(SetDefaultResponseDto, setDefaultResponse);
  }
}
