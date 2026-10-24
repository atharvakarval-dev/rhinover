import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ExchangeRate } from './entities/exchange-rate.entity';
import { RateSource } from './enums/rate-source.enum';
import {
  CURRENCY_CODES,
  isCurrencyCode,
  normalizeCurrency,
} from './currency.constants';

export const RATES_PROVIDER = 'open.er-api.com';
const RATES_URL = 'https://open.er-api.com/v6/latest';
const RATES_TIMEOUT_MS = 6000;
const RATES_ATTEMPTS = 2;
const RETRY_DELAY_MS = 400;

export interface RateRefreshResult {
  ok: boolean;
  base: string;
  written: number;
  asOf: string | null;
  reason: string | null;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

@Injectable()
export class RatesService {
  private readonly logger = new Logger(RatesService.name);

  constructor(
    @InjectRepository(ExchangeRate)
    private readonly exchangeRateRepo: Repository<ExchangeRate>,
  ) {}

  async refresh(baseCurrency: string = 'USD'): Promise<RateRefreshResult> {
    const base = normalizeCurrency(baseCurrency);
    const quotes = await this.fetch(base);

    if (!quotes) {
      return {
        ok: false,
        base,
        written: 0,
        asOf: null,
        reason: `Could not reach ${RATES_PROVIDER}. Manual rates remain unaffected.`,
      };
    }

    const written = await this.store(base, quotes.rates, quotes.asOf);

    this.logger.log(`Exchange rates refreshed for base ${base} (${written} rates written)`);

    return {
      ok: true,
      base,
      written,
      asOf: quotes.asOf.toISOString(),
      reason: null,
    };
  }

  private async store(
    base: string,
    rates: Map<string, number>,
    asOf: Date,
  ): Promise<number> {
    let written = 0;

    for (const [quoteCurrency, rate] of rates.entries()) {
      let existing = await this.exchangeRateRepo.findOne({
        where: {
          baseCurrency: base,
          quoteCurrency,
          source: RateSource.FETCHED,
        },
      });

      if (existing) {
        existing.rate = rate;
        existing.asOf = asOf;
        existing.provider = RATES_PROVIDER;
        await this.exchangeRateRepo.save(existing);
      } else {
        const created = this.exchangeRateRepo.create({
          baseCurrency: base,
          quoteCurrency,
          rate,
          asOf,
          source: RateSource.FETCHED,
          provider: RATES_PROVIDER,
        });
        await this.exchangeRateRepo.save(created);
      }

      written += 1;
    }

    return written;
  }

  private async fetch(
    base: string,
  ): Promise<{ rates: Map<string, number>; asOf: Date } | null> {
    for (let attempt = 1; attempt <= RATES_ATTEMPTS; attempt += 1) {
      const quotes = await this.attempt(base, attempt);
      if (quotes) return quotes;

      if (attempt < RATES_ATTEMPTS) {
        await wait(RETRY_DELAY_MS);
      }
    }

    return null;
  }

  private async attempt(
    base: string,
    attempt: number,
  ): Promise<{ rates: Map<string, number>; asOf: Date } | null> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), RATES_TIMEOUT_MS);

      const response = await fetch(`${RATES_URL}/${encodeURIComponent(base)}`, {
        headers: { accept: 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        this.logger.warn(
          `Exchange rate request failed with status ${response.status} (attempt ${attempt})`,
        );
        return null;
      }

      const body = (await response.json()) as any;

      if (body.result !== 'success' || !body.rates) {
        this.logger.warn(
          `Exchange rate provider returned error: ${body['error-type'] || 'unknown'} (attempt ${attempt})`,
        );
        return null;
      }

      const asOf = body.time_last_update_unix
        ? new Date(body.time_last_update_unix * 1000)
        : new Date();

      const rates = new Map<string, number>();

      for (const [code, value] of Object.entries(body.rates)) {
        const quoteCurrency = normalizeCurrency(code);
        if (!isCurrencyCode(quoteCurrency)) continue;
        if (quoteCurrency === normalizeCurrency(base)) continue;

        const perBase = Number(value);
        if (!Number.isFinite(perBase) || perBase <= 0) continue;

        // Invert: 1 quoteCurrency = (1 / perBase) baseCurrency
        const inverted = 1 / perBase;
        rates.set(quoteCurrency, Number(inverted.toFixed(10)));
      }

      if (rates.size === 0) {
        this.logger.warn(`Exchange rate feed contained no usable rates for ${base}`);
        return null;
      }

      return { rates, asOf };
    } catch (error: any) {
      this.logger.warn(
        `Exchange rate fetch failed for ${base} (attempt ${attempt}): ${error?.message || error}`,
      );
      return null;
    }
  }
}
