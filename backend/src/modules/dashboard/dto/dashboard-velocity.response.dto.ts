import { Expose, Type } from 'class-transformer';

export class StageVelocityItemDto {
  @Expose()
  stageId: number;

  @Expose()
  stageName: string;

  @Expose()
  averageDaysInStage: number;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;
}

export class DashboardVelocityResponseDto {
  @Expose()
  @Type(() => StageVelocityItemDto)
  stages: StageVelocityItemDto[];

  @Expose()
  averageSalesCycleDays: number;

  @Expose()
  longestStageName: string;
}
