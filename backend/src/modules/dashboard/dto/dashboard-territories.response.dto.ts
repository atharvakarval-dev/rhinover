import { Expose, Type } from 'class-transformer';

export class TerritoryItemDto {
  @Expose()
  territory: string;

  @Expose()
  dealCount: number;

  @Expose()
  totalValue: number;

  @Expose()
  percentage: number;
}

export class DashboardTerritoriesResponseDto {
  @Expose()
  @Type(() => TerritoryItemDto)
  territories: TerritoryItemDto[];

  @Expose()
  totalDeals: number;

  @Expose()
  totalValue: number;
}
