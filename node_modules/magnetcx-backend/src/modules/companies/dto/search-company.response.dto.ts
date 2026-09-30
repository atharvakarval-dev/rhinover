import { Expose, Type } from 'class-transformer';

class CompanyDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    domain: string;
}

export class SearchCompanyResponseDto {
    @Expose()
    @Type(() => CompanyDto)
    companies: CompanyDto[];

    @Expose()
    total: number;
}