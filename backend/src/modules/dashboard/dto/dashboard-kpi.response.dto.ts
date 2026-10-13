import { Expose, Type } from 'class-transformer';

export class KPIDataDto {
  @Expose()
  value: number;

  @Expose()
  previousValue: number;

  @Expose()
  delta: number;
}

export class DashboardKpiResponseDto {
  @Expose()
  @Type(() => KPIDataDto)
  totalLeads: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  openDeals: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  wonDeals: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  pipelineValue: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  wonRevenue: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  winRate: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  averageDealSize: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  averageOngoingDealValue: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  averageTimeToCloseLeadDays: KPIDataDto;

  @Expose()
  @Type(() => KPIDataDto)
  averageSalesCycleDays: KPIDataDto;
}
