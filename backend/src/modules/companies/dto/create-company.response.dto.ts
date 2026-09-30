import { Expose, Type } from 'class-transformer';

class CompanyDto {
    @Expose()
    id: number;
}

export class CreateCompanyResponseDto {
    @Expose()
    message: string

    @Expose()
    @Type(() => CompanyDto)
    company: CompanyDto;
}