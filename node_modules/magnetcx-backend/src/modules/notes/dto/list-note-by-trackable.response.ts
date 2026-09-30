import { Expose, Type } from "class-transformer";

class UserDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;
}

class DealDto {

    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    associationId: number;
}

class ContactDto {

    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    associationId: number;
}

class CompanyDto {

    @Expose()
    id: number;

    @Expose()
    name: string;

    @Expose()
    associationId: number;
}

class AssociationDto {

    @Expose()
    @Type(() => DealDto)
    deals?: DealDto[];

    @Expose()
    @Type(() => ContactDto)
    contacts?: ContactDto[];

    @Expose()
    @Type(() => CompanyDto)
    companies?: CompanyDto[];
}

class FileDto {
    @Expose()
    id: number;

    @Expose()
    originalName: string;
}

class NoteDto {
    @Expose()
    id: number;

    @Expose()
    note: string;

    @Expose({ name: 'createdBy' })
    @Type(() => UserDto)
    createdByUser: UserDto;

    @Expose()
    createdAt: Date;

    @Expose()
    @Type(() => AssociationDto)
    associations: AssociationDto[];

    @Expose()
    @Type(() => FileDto)
    files: FileDto[];

}

export class ListNoteByTrackableResponseDto {
    @Expose()
    @Type(() => NoteDto)
    notes: NoteDto[];

    @Expose()
    total: number;
}