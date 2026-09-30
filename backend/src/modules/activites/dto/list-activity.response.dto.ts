import { Expose, Type } from "class-transformer";

class UserDto {
    @Expose()
    id: number;

    @Expose()
    firstName: string;

    @Expose()
    lastName: string;
}

export class ActivityDto {
    @Expose()
    id: number;

    @Expose()
    trackableId: number;

    @Expose()
    trackableType: string;

    @Expose()
    action: string;

    @Expose()
    parameters: Record<string, any>;

    @Expose()
    @Type(() => UserDto)
    owner: UserDto;

    @Expose()
    recipientId: number;

    @Expose()
    recipientType: string;

    @Expose()
    createdAt: Date;

    @Expose()
    message: string;
}

export class ListActivityResponseDto {
    @Expose()
    @Type(() => ActivityDto)
    activities: ActivityDto[];

    @Expose()
    total: number;
}