import { Expose, Type } from 'class-transformer';

class ContactSearchDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;

    @Expose()
    company: string;
}

export class SearchContactResponseDto {
    @Expose()
    @Type(() => ContactSearchDto)
    contacts: ContactSearchDto[];

    @Expose()
    total: number;
}