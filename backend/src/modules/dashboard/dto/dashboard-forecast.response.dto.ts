import { Expose, Type } from 'class-transformer';

export class ForecastMonthDto {
  @Expose()
  month: string; // e.g. "2026-10" or "Oct 2026"

  @Expose()
  forecasted: number;

  @Expose()
  actual: number;

  @Expose()
  pipeline: number;
}

export class DashboardForecastResponseDto {
  @Expose()
  @Type(() => ForecastMonthDto)
  forecast: ForecastMonthDto[];

  @Expose()
  totalForecasted: number;

  @Expose()
  totalActual: number;

  @Expose()
  totalPipeline: number;

  @Expose()
  monthlyRunRate: number;
}
