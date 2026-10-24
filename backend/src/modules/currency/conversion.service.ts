import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExchangeRate } from './entities/exchange-rate.entity';
import { RateSource } from './enums/rate-source.enum';
import { Organization } from '../organizations/entities/organization.entity';
import { Deal } from '../deals/entities/deal.entity';
import {
  minorUnitsOf,
  normalizeCurrency,
} from './currency.constants';

export interface DealFxFields {
  baseAmount: number | null;
  baseCurrency: string | null;
  fxRate: number | null;
  fxRateAt: Date | null;
}

export interface ResolvedRate {
  rate: number;
  asOf: Date;
  source: RateSource | 'SAME';
}

export interface UnconvertedDealsInfo {
  count: number;
  currencies: string[];
}

export interface RerateResult {
  converted: number;
  cleared: number;
  missing: string[];
}

@Injectable()
export class ConversionService {
  private readonly logger = new Logger(ConversionService.name);

  constructor(
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepo: Repository<ExchangeRate>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    @InjectRepository(Deal)
    private readonly dealRepo: Repository<Deal>,
  ) {}

  async reportingCurrency(organizationId?: number | null): Promise<string> {
    if (!organizationId) return 'USD';
    const org = await this.orgRepo.findOne({
      where: { id: organizationId },
      select: ['id', 'reportingCurrency'],
    });
    return normalizeCurrency(org?.reportingCurrency || 'USD');
  }

  async resolveRate(
    baseCurrency: string,
    quoteCurrency: string,
  ): Promise<ResolvedRate | null> {
    const base = normalizeCurrency(baseCurrency);
    const quote = normalizeCurrency(quoteCurrency);

    if (base === quote) {
      return {
        rate: 1,
        asOf: new Date(),
        source: 'SAME',
      };
    }

    // 1. Check for manual override first
    const manualRate = await this.exchangeRateRepo.findOne({
      where: {
        baseCurrency: base,
        quoteCurrency: quote,
        source: RateSource.MANUAL,
      },
    });

    if (manualRate && Number(manualRate.rate) > 0) {
      return {
        rate: Number(manualRate.rate),
        asOf: manualRate.asOf,
        source: RateSource.MANUAL,
      };
    }

    // 2. Fall back to fetched rate
    const fetchedRate = await this.exchangeRateRepo.findOne({
      where: {
        baseCurrency: base,
        quoteCurrency: quote,
        source: RateSource.FETCHED,
      },
    });

    if (fetchedRate && Number(fetchedRate.rate) > 0) {
      return {
        rate: Number(fetchedRate.rate),
        asOf: fetchedRate.asOf,
        source: RateSource.FETCHED,
      };
    }

    return null;
  }

  async convert(
    amount: number | null | undefined,
    fromCurrency: string,
    toCurrency: string,
  ): Promise<{ amount: number; rate: number; asOf: Date } | null> {
    if (amount === null || amount === undefined) return null;
    const resolved = await this.resolveRate(toCurrency, fromCurrency);
    if (!resolved) return null;

    const minorUnits = minorUnitsOf(toCurrency);
    const converted = Number((amount * resolved.rate).toFixed(minorUnits));
    return {
      amount: converted,
      rate: resolved.rate,
      asOf: resolved.asOf,
    };
  }

  async dealFields(
    amount: number | null | undefined,
    currency: string | null | undefined,
    organizationId?: number | null,
  ): Promise<DealFxFields> {
    if (amount === null || amount === undefined || isNaN(amount)) {
      return {
        baseAmount: null,
        baseCurrency: null,
        fxRate: null,
        fxRateAt: null,
      };
    }

    const baseCurrency = await this.reportingCurrency(organizationId);
    const quoteCurrency = normalizeCurrency(currency || baseCurrency);

    const resolved = await this.resolveRate(baseCurrency, quoteCurrency);
    if (!resolved) {
      return {
        baseAmount: null,
        baseCurrency: null,
        fxRate: null,
        fxRateAt: null,
      };
    }

    const minorUnits = minorUnitsOf(baseCurrency);
    const baseAmount = Number((amount * resolved.rate).toFixed(minorUnits));

    return {
      baseAmount,
      baseCurrency,
      fxRate: resolved.rate,
      fxRateAt: resolved.asOf,
    };
  }

  async unconverted(organizationId: number): Promise<UnconvertedDealsInfo> {
    const deals = await this.dealRepo
      .createQueryBuilder('deal')
      .where('deal.organization_id = :orgId', { orgId: organizationId })
      .andWhere('deal.amount IS NOT NULL')
      .andWhere('deal.base_amount IS NULL')
      .select(['deal.id', 'deal.currency'])
      .getMany();

    const distinctCurrencies = Array.from(
      new Set(deals.map((d) => normalizeCurrency(d.currency))),
    ).filter(Boolean);

    return {
      count: deals.length,
      currencies: distinctCurrencies,
    };
  }

  async fillMissing(organizationId: number): Promise<{ converted: number }> {
    const deals = await this.dealRepo
      .createQueryBuilder('deal')
      .where('deal.organization_id = :orgId', { orgId: organizationId })
      .andWhere('deal.amount IS NOT NULL')
      .andWhere('deal.base_amount IS NULL')
      .getMany();

    let converted = 0;
    for (const deal of deals) {
      const fx = await this.dealFields(deal.amount, deal.currency, organizationId);
      if (fx.baseAmount !== null) {
        deal.baseAmount = fx.baseAmount;
        deal.baseCurrency = fx.baseCurrency;
        deal.fxRate = fx.fxRate;
        deal.fxRateAt = fx.fxRateAt;
        await this.dealRepo.save(deal);
        converted += 1;
      }
    }

    return { converted };
  }

  async rerateAll(organizationId: number): Promise<RerateResult> {
    const baseCurrency = await this.reportingCurrency(organizationId);
    const deals = await this.dealRepo.find({
      where: { organizationId },
    });

    let converted = 0;
    let cleared = 0;
    const missingSet = new Set<string>();

    for (const deal of deals) {
      if (deal.amount === null || deal.amount === undefined) continue;

      const fx = await this.dealFields(deal.amount, deal.currency, organizationId);
      if (fx.baseAmount !== null) {
        deal.baseAmount = fx.baseAmount;
        deal.baseCurrency = fx.baseCurrency;
        deal.fxRate = fx.fxRate;
        deal.fxRateAt = fx.fxRateAt;
        converted += 1;
      } else {
        deal.baseAmount = null;
        deal.baseCurrency = null;
        deal.fxRate = null;
        deal.fxRateAt = null;
        cleared += 1;
        if (deal.currency) {
          missingSet.add(normalizeCurrency(deal.currency));
        }
      }
      await this.dealRepo.save(deal);
    }

    return {
      converted,
      cleared,
      missing: Array.from(missingSet),
    };
  }
}
