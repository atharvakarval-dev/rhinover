import { Expose, Type } from 'class-transformer';

class OrganizationDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    role: string;

    @Expose()
    isDefault: boolean;
}

export class GetCurrentUserResponseDto {
    @Expose()
    id: number;

    @Expose()
    email: string;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    countryCode: string;

    @Expose()
    mobileNumber: string;

    @Expose()
    calendlyPat: string;

    @Expose()
    @Type(() => OrganizationDto)
    organizations: OrganizationDto[];
}