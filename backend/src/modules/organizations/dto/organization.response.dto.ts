import { Expose } from 'class-transformer';

export class OrganizationResponseDto {
    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    phoneNumber: string;

    @Expose()
    website: string;

    @Expose()
    industry: string;

    @Expose()
    teamSize: string;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}