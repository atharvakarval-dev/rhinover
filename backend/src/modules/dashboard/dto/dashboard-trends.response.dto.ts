import { Expose, Type } from 'class-transformer';

export class TrendDataPointDto {
  @Expose()
  dateLabel: string; // e.g. "2026-10-01" or "Oct Week 1"

  @Expose()
  leads: number;

  @Expose()
  deals: number;

  @Expose()
  wonDeals: number;

  @Expose()
  lostDeals: number;

  @Expose()
  wonRevenue: number;
}

export class DashboardTrendsResponseDto {
  @Expose()
  @Type(() => TrendDataPointDto)
  trends: TrendDataPointDto[];
}
