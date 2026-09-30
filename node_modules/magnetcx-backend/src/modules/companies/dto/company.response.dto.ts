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

export class CompanyResponseDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    domain: string;

    @Expose()
    industry: string;

    @Expose()
    city: string;

    @Expose()
    state: string;

    @Expose()
    country: string;

    // Firmographic & segmentation
    @Expose()
    employeeSize: string;

    @Expose()
    targetSegment: string;

    @Expose()
    accountTier: string;

    @Expose()
    accountStatus: string;

    @Expose()
    primaryUseCase: string;

    @Expose()
    primaryPain: string;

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