import { Expose, Type } from 'class-transformer';

class OrganizationDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    role: string;
}

export class GetMyOrganizationsResponseDto {
    @Expose()
    @Type(() => OrganizationDto)
    organizations: OrganizationDto[];
}