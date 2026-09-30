import { Expose, Type } from 'class-transformer';

class UserDto {

    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;
}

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
    remindAt: Date;

    @Expose()
    status: string;

    @Expose()
    note: string;

    @Expose({ name: 'createdBy' })
    @Type(() => UserDto)
    createdByUser: UserDto;

    @Expose()
    createdAt: Date;

    @Expose()
    @Type(() => AssigneeDto)
    assignee?: AssigneeDto;

    @Expose()
    @Type(() => AssociationDto)
    associations: AssociationDto[];

}

export class ListTaskByTrackableResponseDto {

    @Expose()
    @Type(() => TaskDto)
    tasks: TaskDto[];

    @Expose()
    total: number;
}