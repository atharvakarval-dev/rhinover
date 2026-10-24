import {
  BadRequestException,
  Injectable,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExchangeRate } from './entities/exchange-rate.entity';
import { RateSource } from './enums/rate-source.enum';
import { Organization } from '../organizations/entities/organization.entity';
import { Deal } from '../deals/entities/deal.entity';
import { ConversionService } from './conversion.service';
import { RatesService } from './rates.service';
import {
  CURRENCIES,
  currencyName,
  currencySymbol,
  isCurrencyCode,
  normalizeCurrency,
} from './currency.constants';

export interface CurrencyRateDto {
  currency: string;
  name: string;
  symbol: string;
  rate: number;
  asOf: string;
  source: RateSource;
  provider: string | null;
  overriding: boolean;
}

export interface CurrencyUsageDto {
  currency: string;
  name: string;
  symbol: string;
  deals: number;
  convertible: boolean;
}

export interface CurrencySettingsDto {
  reportingCurrency: string;
  refreshedAt: string | null;
  rates: CurrencyRateDto[];
  inUse: CurrencyUsageDto[];
  unconverted: {
    count: number;
    currencies: string[];
  };
  catalog: typeof CURRENCIES;
}

@Injectable()
export class CurrencyService {
  private readonly logger = new Logger(CurrencyService.name);

  constructor(
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepo: Repository<ExchangeRate>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
    private readonly conversionService: ConversionService,
    private readonly ratesService: RatesService,
  ) {}

  async getSettings(organizationId: number): Promise<CurrencySettingsDto> {
    const reportingCurrency = await this.conversionService.reportingCurrency(organizationId);

    const [rows, org, unconverted, dealGroups] = await Promise.all([
      this.exchangeRateRepo.find({
        where: { baseCurrency: reportingCurrency },
      }),
      this.orgRepo.findOne({
        where: { id: organizationId },
        select: ['id', 'ratesRefreshedAt'],
      }),
      this.conversionService.unconverted(organizationId),
      this.dealRepo
        .createQueryBuilder('deal')
        .select('deal.currency', 'currency')
        .addSelect('COUNT(*)', 'count')
        .where('deal.organization_id = :orgId', { orgId: organizationId })
        .andWhere('deal.amount IS NOT NULL')
        .groupBy('deal.currency')
        .getRawMany(),
    ]);

    const manualQuotes = new Set(
      rows
        .filter((r) => r.source === RateSource.MANUAL)
        .map((r) => normalizeCurrency(r.quoteCurrency)),
    );

    const effectiveMap = new Map<string, CurrencyRateDto>();

    for (const row of rows) {
      const code = normalizeCurrency(row.quoteCurrency);
      if (row.source === RateSource.FETCHED && manualQuotes.has(code)) {
        continue;
      }

      effectiveMap.set(code, {
        currency: code,
        name: currencyName(code),
        symbol: currencySymbol(code),
        rate: Number(Number(row.rate).toFixed(6)),
        asOf: row.asOf ? row.asOf.toISOString() : new Date().toISOString(),
        source: row.source,
        provider: row.provider,
        overriding: row.source === RateSource.MANUAL,
      });
    }

    const convertibleSet = new Set([reportingCurrency, ...effectiveMap.keys()]);

    const inUse: CurrencyUsageDto[] = dealGroups.map((g) => {
      const code = normalizeCurrency(g.currency);
      return {
        currency: code,
        name: currencyName(code),
        symbol: currencySymbol(code),
        deals: Number(g.count) || 0,
        convertible: convertibleSet.has(code),
      };
    }).sort((a, b) => b.deals - a.deals);

    return {
      reportingCurrency,
      refreshedAt: org?.ratesRefreshedAt ? org.ratesRefreshedAt.toISOString() : null,
      rates: Array.from(effectiveMap.values()).sort((a, b) =>
        a.currency.localeCompare(b.currency),
      ),
      inUse,
      unconverted,
      catalog: CURRENCIES,
    };
  }

  async setReportingCurrency(
    organizationId: number,
    code: string,
  ): Promise<CurrencySettingsDto> {
    const nextCurrency = normalizeCurrency(code);
    if (!isCurrencyCode(nextCurrency)) {
      throw new BadRequestException(`Unsupported currency code: ${code}`);
    }

    const current = await this.conversionService.reportingCurrency(organizationId);
    if (nextCurrency !== current) {
      await this.orgRepo.update(organizationId, {
        reportingCurrency: nextCurrency,
        ratesRefreshedAt: new Date(),
      });

      // Refresh rates for newly selected base currency
      await this.ratesService.refresh(nextCurrency);

      // Recalculate base amounts for all existing deals
      await this.conversionService.rerateAll(organizationId);
    }

    return this.getSettings(organizationId);
  }

  async setManualRate(
    organizationId: number,
    code: string,
    rate: number,
  ): Promise<CurrencySettingsDto> {
    const quoteCurrency = normalizeCurrency(code);
    if (!isCurrencyCode(quoteCurrency)) {
      throw new BadRequestException(`Unsupported currency code: ${code}`);
    }

    const baseCurrency = await this.conversionService.reportingCurrency(organizationId);
    if (quoteCurrency === baseCurrency) {
      throw new BadRequestException(
        `${baseCurrency} is the reporting currency — its rate is always 1.`,
      );
    }

    if (rate <= 0) {
      throw new BadRequestException('Exchange rate must be greater than zero.');
    }

    let existing = await this.exchangeRateRepo.findOne({
      where: {
        baseCurrency,
        quoteCurrency,
        source: RateSource.MANUAL,
      },
    });

    const now = new Date();
    if (existing) {
      existing.rate = rate;
      existing.asOf = now;
      await this.exchangeRateRepo.save(existing);
    } else {
      const created = this.exchangeRateRepo.create({
        baseCurrency,
        quoteCurrency,
        rate,
        asOf: now,
        source: RateSource.MANUAL,
        provider: 'MANUAL',
      });
      await this.exchangeRateRepo.save(created);
    }

    await this.conversionService.fillMissing(organizationId);
    return this.getSettings(organizationId);
  }

  async removeManualRate(
    organizationId: number,
    code: string,
  ): Promise<CurrencySettingsDto> {
    const quoteCurrency = normalizeCurrency(code);
    const baseCurrency = await this.conversionService.reportingCurrency(organizationId);

    await this.exchangeRateRepo.delete({
      baseCurrency,
      quoteCurrency,
      source: RateSource.MANUAL,
    });

    return this.getSettings(organizationId);
  }

  async refreshRates(organizationId: number): Promise<CurrencySettingsDto> {
    const base = await this.conversionService.reportingCurrency(organizationId);
    const res = await this.ratesService.refresh(base);

    if (res.ok) {
      await this.orgRepo.update(organizationId, {
        ratesRefreshedAt: new Date(),
      });
      await this.conversionService.fillMissing(organizationId);
    }

    return this.getSettings(organizationId);
  }
}
