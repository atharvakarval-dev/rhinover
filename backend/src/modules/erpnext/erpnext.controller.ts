import {
  Controller,
  Get,
  Patch,
  Post,
  Body,
  Param,
  Query,
  ParseIntPipe,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { ErpnextService } from './erpnext.service';
import { UpdateErpnextSettingsDto } from './dto/update-erpnext-settings.dto';
import { ExportDealToQuotationDto, ExportDealToInvoiceDto } from './dto/export-deal.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';

@Controller('erpnext')
export class ErpnextController {
  constructor(
    private readonly erpnextService: ErpnextService,
    private readonly cls: ClsService,
  ) {}

  private getOrgId(): number {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return currentUser.organizationId;
  }

  @Get('settings')
  @UseGuards(JwtAuthGuard)
  async getSettings() {
    return await this.erpnextService.getSettings(this.getOrgId());
  }

  @Patch('settings')
  @UseGuards(JwtAuthGuard)
  async updateSettings(@Body() dto: UpdateErpnextSettingsDto) {
    return await this.erpnextService.updateSettings(this.getOrgId(), dto);
  }

  @Post('test-connection')
  @UseGuards(JwtAuthGuard)
  async testConnection() {
    return await this.erpnextService.testConnection(this.getOrgId());
  }

  @Get('companies')
  @UseGuards(JwtAuthGuard)
  async getCompanies() {
    return await this.erpnextService.getCompanies(this.getOrgId());
  }

  @Post('sync/products')
  @UseGuards(JwtAuthGuard)
  async syncProducts() {
    return await this.erpnextService.syncProductsFromERPNext(this.getOrgId());
  }

  @Post('deals/:dealId/quotation')
  @UseGuards(JwtAuthGuard)
  async exportQuotation(
    @Param('dealId', ParseIntPipe) dealId: number,
    @Body() dto: ExportDealToQuotationDto,
  ) {
    return await this.erpnextService.exportDealToQuotation(this.getOrgId(), dealId, dto);
  }

  @Post('deals/:dealId/invoice')
  @UseGuards(JwtAuthGuard)
  async exportInvoice(
    @Param('dealId', ParseIntPipe) dealId: number,
    @Body() dto: ExportDealToInvoiceDto,
  ) {
    return await this.erpnextService.exportDealToSalesInvoice(this.getOrgId(), dealId, dto);
  }

  @Get('logs')
  @UseGuards(JwtAuthGuard)
  async getLogs(@Query('limit') limit?: string) {
    const parsedLimit = limit ? parseInt(limit, 10) : 30;
    return await this.erpnextService.getSyncLogs(this.getOrgId(), parsedLimit);
  }

  @Public()
  @Post('webhook')
  @HttpCode(HttpStatus.OK)
  async webhook(@Body() payload: Record<string, any>) {
    return await this.erpnextService.handleWebhook(payload);
  }
}
