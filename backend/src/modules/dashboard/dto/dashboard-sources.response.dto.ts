import { Expose, Type } from 'class-transformer';

export class LeadSourceItemDto {
  @Expose()
  source: string;

  @Expose()
  count: number;

  @Expose()
  percentage: number;
}

export class DealSourceItemDto {
  @Expose()
  source: string;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;

  @Expose()
  percentage: number;
}

export class DashboardSourcesResponseDto {
  @Expose()
  @Type(() => LeadSourceItemDto)
  leadSources: LeadSourceItemDto[];

  @Expose()
  @Type(() => DealSourceItemDto)
  dealSources: DealSourceItemDto[];
}
