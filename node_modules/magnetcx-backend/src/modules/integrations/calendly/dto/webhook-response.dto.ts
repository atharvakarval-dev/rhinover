import { Expose, Type } from 'class-transformer';

export class WebhookDataDto {
    @Expose()
    contactId?: number;

    @Expose()
    companyId?: number;

    @Expose()
    dealId?: number | null;

    @Expose()
    ownerId?: number;
}

export class WebhookResponseDto {
    @Expose()
    success: boolean;

    @Expose()
    message: string;

    @Expose()
    @Type(() => WebhookDataDto)
    data?: WebhookDataDto;
}
