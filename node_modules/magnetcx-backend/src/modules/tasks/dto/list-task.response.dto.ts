import { Expose, Transform, Type } from 'class-transformer';

class AssigneeDto {

    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;
}

class DealDto {

    @Expose()
    id: number;

    @Expose()
    name: string;
}

class ContactDto {

    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;
}

class CompanyDto {

    @Expose()
    id: number;

    @Expose()
    name: string;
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

class TaskDto {

    @Expose()
    id: number;

    @Expose()
    title: string;

    @Expose()
    type: string;

    @Expose()
    priority: string;

    @Expose()
    dueOn: Date;

    @Expose()
    status: string;

    @Expose()
    @Type(() => AssigneeDto)
    assignee?: AssigneeDto;

    @Expose()
    @Type(() => AssociationDto)
    associations: AssociationDto[];

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class ListTaskResponseDto {

    @Expose()
    @Type(() => TaskDto)
    tasks: TaskDto[];

    @Expose()
    total: number;
}