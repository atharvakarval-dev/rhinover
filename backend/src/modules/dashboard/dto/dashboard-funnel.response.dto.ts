import { Expose, Type } from 'class-transformer';

export class FunnelStageDto {
  @Expose()
  stageId: number | string;

  @Expose()
  stageName: string;

  @Expose()
  type: string;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;

  @Expose()
  conversionRate: number;

  @Expose()
  overallConversionRate: number;
}

export class DashboardFunnelResponseDto {
  @Expose()
  @Type(() => FunnelStageDto)
  stages: FunnelStageDto[];

  @Expose()
  totalLeads: number;

  @Expose()
  totalWon: number;

  @Expose()
  overallLeadToWonRate: number;
}
