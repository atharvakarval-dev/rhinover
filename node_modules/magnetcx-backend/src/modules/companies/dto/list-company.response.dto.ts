import { Expose, Type } from 'class-transformer';

class OwnerDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;

    @Expose()
    countryCode: string;

    @Expose()
    mobileNumber: string;
}

class CompanyDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    domain: string;

    @Expose()
    targetSegment: string;

    @Expose()
    accountTier: string;

    @Expose()
    accountStatus: string;

    @Expose()
    strategicLogo: boolean;

    @Expose()
    @Type(() => OwnerDto)
    owner?: OwnerDto;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class ListCompanyResponseDto {
    @Expose()
    @Type(() => CompanyDto)
    companies: CompanyDto[];

    @Expose()
    total: number;
}