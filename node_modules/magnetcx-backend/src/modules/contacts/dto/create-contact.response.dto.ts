import { Expose, Type } from 'class-transformer';

class ContactDto {
    @Expose()
    id: number;
}

export class CreateContactResponseDto {
    @Expose()
    message: string;

    @Expose()
    @Type(() => ContactDto)
    contact: ContactDto;
}