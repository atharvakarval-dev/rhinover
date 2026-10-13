import { Expose, Type } from 'class-transformer';

export class LostReasonItemDto {
  @Expose()
  reason: string;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;

  @Expose()
  percentage: number;
}

export class DashboardLostReasonsResponseDto {
  @Expose()
  @Type(() => LostReasonItemDto)
  reasons: LostReasonItemDto[];

  @Expose()
  totalLostDeals: number;

  @Expose()
  totalLostValue: number;
}
