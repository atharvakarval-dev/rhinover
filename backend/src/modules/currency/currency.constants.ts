export interface CurrencyMeta {
  code: string;
  name: string;
  symbol: string;
  minorUnits: number;
}

export const CURRENCIES: CurrencyMeta[] = [
  { code: 'USD', name: 'US Dollar', symbol: '$', minorUnits: 2 },
  { code: 'EUR', name: 'Euro', symbol: '€', minorUnits: 2 },
  { code: 'GBP', name: 'British Pound', symbol: '£', minorUnits: 2 },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', minorUnits: 2 },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', minorUnits: 0 },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', minorUnits: 2 },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', minorUnits: 2 },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', minorUnits: 2 },
  { code: 'CNY', name: 'Chinese Yuan', symbol: 'CN¥', minorUnits: 2 },
  { code: 'HKD', name: 'Hong Kong Dollar', symbol: 'HK$', minorUnits: 2 },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', minorUnits: 2 },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', minorUnits: 2 },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR', minorUnits: 2 },
  { code: 'ZAR', name: 'South African Rand', symbol: 'R', minorUnits: 2 },
];

export const CURRENCY_CODES = CURRENCIES.map((c) => c.code);

const CURRENCY_MAP = new Map<string, CurrencyMeta>(
  CURRENCIES.map((c) => [c.code, c]),
);

export function normalizeCurrency(code: string | null | undefined): string {
  if (!code) return 'USD';
  return code.trim().toUpperCase();
}

export function isCurrencyCode(code: string): boolean {
  return CURRENCY_MAP.has(normalizeCurrency(code));
}

export function currencyName(code: string): string {
  const meta = CURRENCY_MAP.get(normalizeCurrency(code));
  return meta ? meta.name : code;
}

export function currencySymbol(code: string): string {
  const meta = CURRENCY_MAP.get(normalizeCurrency(code));
  return meta ? meta.symbol : code;
}

export function minorUnitsOf(code: string): number {
  const meta = CURRENCY_MAP.get(normalizeCurrency(code));
  return meta ? meta.minorUnits : 2;
}
