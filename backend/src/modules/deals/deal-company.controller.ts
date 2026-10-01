import {
  Controller,
  Post,
  Body,
  Param,
  UseGuards,
  ParseIntPipe,
  Delete,
} from '@nestjs/common';
import { DealCompanyService } from './deal-company.service';
import { AssignCompanyDto } from './dto/assign-company.dto';
import { AssignCompanyResponseDto } from './dto/assign-company.response.dto';
import { RemoveCompanyResponseDto } from './dto/remove-company.response.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { plainToInstance } from 'class-transformer';

@Controller('deals')
@UseGuards(JwtAuthGuard)
export class DealCompanyController {
  constructor(private readonly dealCompanyService: DealCompanyService) {}

  @Post(':id/companies/assign')
  async assignCompanies(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: AssignCompanyDto,
  ) {
    const assignCompanyResponse = await this.dealCompanyService.assignCompanies(
      id,
      body.companyIds,
    );
    return plainToInstance(AssignCompanyResponseDto, assignCompanyResponse);
  }

  @Delete(':id/companies/:companyId')
  async removeCompany(
    @Param('id', ParseIntPipe) id: number,
    @Param('companyId', ParseIntPipe) companyId: number,
  ) {
    const removeCompanyResponse = await this.dealCompanyService.removeCompany(
      id,
      companyId,
    );
    return plainToInstance(RemoveCompanyResponseDto, removeCompanyResponse);
  }
}
