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

class ContactDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;

    @Expose()
    contactNumber: string;

    @Expose()
    jobTitle: string;

    @Expose()
    department: string;

    @Expose()
    company: string;

    @Expose()
    @Type(() => OwnerDto)
    owner?: OwnerDto;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class ListContactResponseDto {
    @Expose()
    @Type(() => ContactDto)
    contacts: ContactDto[];

    @Expose()
    total: number;
}