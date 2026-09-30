import { Expose, Type } from 'class-transformer';

class UserDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;

    @Expose()
    email: string;
}

export class SearchUserResponseDto {
    @Expose()
    @Type(() => UserDto)
    users: UserDto[];
}
