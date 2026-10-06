import { Expose, Type } from 'class-transformer';

export class TrendDataPointDto {
  @Expose()
  dateLabel: string; // e.g. "2026-10-01" or "Oct Week 1"

  @Expose()
  wonDeals: number;

  @Expose()
  lostDeals: number;
}

export class DashboardTrendsResponseDto {
  @Expose()
  @Type(() => TrendDataPointDto)
  trends: TrendDataPointDto[];
}
