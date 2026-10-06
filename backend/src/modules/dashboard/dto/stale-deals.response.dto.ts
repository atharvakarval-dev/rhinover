import { Expose, Type } from 'class-transformer';

export class StaleDealDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  amount: number | null;

  @Expose()
  currency: string | null;

  @Expose()
  stageName: string | null;

  @Expose()
  ownerName: string | null;

  @Expose()
  updatedAt: Date;

  @Expose()
  daysInactive: number;
}

export class StaleDealsResponseDto {
  @Expose()
  @Type(() => StaleDealDto)
  deals: StaleDealDto[];
}

