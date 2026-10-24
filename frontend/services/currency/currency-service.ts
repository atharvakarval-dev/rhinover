import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

export interface CurrencyRateItem {
  currency: string;
  name: string;
  symbol: string;
  rate: number;
  asOf: string;
  source: 'FETCHED' | 'MANUAL';
  provider: string | null;
  overriding: boolean;
}

export interface CurrencyUsageItem {
  currency: string;
  name: string;
  symbol: string;
  deals: number;
  convertible: boolean;
}

export interface CurrencyCatalogItem {
  code: string;
  name: string;
  symbol: string;
  minorUnits: number;
}

export interface CurrencySettingsData {
  reportingCurrency: string;
  refreshedAt: string | null;
  rates: CurrencyRateItem[];
  inUse: CurrencyUsageItem[];
  unconverted: {
    count: number;
    currencies: string[];
  };
  catalog: CurrencyCatalogItem[];
}

export const fetchCurrencySettingsService = async (): Promise<CurrencySettingsData> =>
  handleRequest("get", apiEndpoints.currencySettings);

export const setReportingCurrencyService = async (
  code: string,
): Promise<CurrencySettingsData> =>
  handleRequest("post", apiEndpoints.currencyReporting, { code });

export const setManualRateService = async (
  code: string,
  rate: number,
): Promise<CurrencySettingsData> =>
  handleRequest("post", apiEndpoints.currencyManualRate, { code, rate });

export const removeManualRateService = async (
  code: string,
): Promise<CurrencySettingsData> =>
  handleRequest("delete", apiEndpoints.currencyRemoveManualRate(code));

export const refreshRatesService = async (): Promise<CurrencySettingsData> =>
  handleRequest("post", apiEndpoints.currencyRefresh);

export const convertCurrencyService = async (
  amount: number,
  from: string,
  to: string,
): Promise<{ amount: number; rate: number; asOf: string } | null> =>
  handleRequest("get", `${apiEndpoints.currencyConvert}?amount=${amount}&from=${from}&to=${to}`);
