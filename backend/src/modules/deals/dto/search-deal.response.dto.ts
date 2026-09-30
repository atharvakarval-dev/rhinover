import { Expose, Type } from "class-transformer";

class DealDto {
    @Expose()
    id: number;

    @Expose()
    name: string;
}

export class SearchDealResponseDto {
    @Expose()
    @Type(() => DealDto)
    deals: DealDto[];

    @Expose()
    total: number;
}