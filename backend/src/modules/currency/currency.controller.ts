import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { CurrencyService } from './currency.service';
import { ConversionService } from './conversion.service';
import { SetReportingCurrencyDto } from './dto/set-reporting-currency.dto';
import { SetManualRateDto } from './dto/set-manual-rate.dto';

@Controller('currency')
@UseGuards(JwtAuthGuard)
export class CurrencyController {
  constructor(
    private readonly currencyService: CurrencyService,
    private readonly conversionService: ConversionService,
    private readonly cls: ClsService,
  ) {}

  private getOrganizationId(): number {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return user.organizationId;
  }

  @Get('settings')
  async getSettings() {
    return this.currencyService.getSettings(this.getOrganizationId());
  }

  @Post('reporting')
  async setReportingCurrency(@Body() dto: SetReportingCurrencyDto) {
    return this.currencyService.setReportingCurrency(
      this.getOrganizationId(),
      dto.code,
    );
  }

  @Post('manual')
  async setManualRate(@Body() dto: SetManualRateDto) {
    return this.currencyService.setManualRate(
      this.getOrganizationId(),
      dto.code,
      dto.rate,
    );
  }

  @Delete('manual/:code')
  async removeManualRate(@Param('code') code: string) {
    return this.currencyService.removeManualRate(
      this.getOrganizationId(),
      code,
    );
  }

  @Post('refresh')
  async refreshRates() {
    return this.currencyService.refreshRates(this.getOrganizationId());
  }

  @Get('convert')
  async convert(
    @Query('amount') amount: string,
    @Query('from') from: string,
    @Query('to') to: string,
  ) {
    const numericAmount = parseFloat(amount);
    return this.conversionService.convert(numericAmount, from, to);
  }
}
