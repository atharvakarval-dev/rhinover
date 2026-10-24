import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ExchangeRate } from './entities/exchange-rate.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Deal } from '../deals/entities/deal.entity';
import { CurrencyService } from './currency.service';
import { ConversionService } from './conversion.service';
import { RatesService } from './rates.service';
import { CurrencyController } from './currency.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ExchangeRate, Organization, Deal]),
  ],
  controllers: [CurrencyController],
  providers: [CurrencyService, ConversionService, RatesService],
  exports: [CurrencyService, ConversionService, RatesService],
})
export class CurrencyModule {}
