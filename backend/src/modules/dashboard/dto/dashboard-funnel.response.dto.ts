import { Expose, Type } from 'class-transformer';

export class FunnelStageDto {
  @Expose()
  stageId: number;

  @Expose()
  stageName: string;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;
}

export class DashboardFunnelResponseDto {
  @Expose()
  @Type(() => FunnelStageDto)
  stages: FunnelStageDto[];
}
