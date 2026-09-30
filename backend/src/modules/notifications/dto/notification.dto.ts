import { Expose, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class ListNotificationDto {
    @IsInt()
    @Min(1)
    @Max(100)
    @Type(() => Number)
    take: number;

    @IsInt()
    @Min(0)
    @Type(() => Number)
    skip: number;
}

export class NotificationDto {
    @Expose()
    id: number;

    @Expose()
    title: string;

    @Expose()
    message: string;

    @Expose()
    type: string;

    @Expose()
    isRead: boolean;

    @Expose()
    meta: Record<string, any>;

    @Expose()
    createdAt: Date;
}

export class ListNotificationResponseDto {
    @Expose()
    @Type(() => NotificationDto)
    notifications: NotificationDto[];

    @Expose()
    total: number;

    @Expose()
    unreadCount: number;
}

export class UpdateNotificationReadResponseDto {
    @Expose()
    message: string;
}
