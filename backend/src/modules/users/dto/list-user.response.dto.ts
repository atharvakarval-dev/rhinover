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

    @Expose()
    countryCode: string;

    @Expose()
    mobileNumber: string;

    @Expose()
    role: string;

    @Expose()
    isActive: boolean;

    @Expose()
    isVerified: boolean;

    @Expose()
    createdAt: Date;

    @Expose()
    updatedAt: Date;
}

export class ListUserResponseDto {
    @Expose()
    @Type(() => UserDto)
    users: UserDto[];

    @Expose()
    total: number;
}
