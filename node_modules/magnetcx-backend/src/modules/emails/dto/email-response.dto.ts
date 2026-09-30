import { Expose, Type } from 'class-transformer';

class EmailRecipientResponseDto {
    @Expose()
    recipientEmail: string;

    @Expose()
    recipientName: string;

    @Expose()
    type: string;
}

export class EmailResponseDto {
    @Expose()
    id: number;

    @Expose()
    subject: string;

    @Expose()
    body: string;

    @Expose()
    fromEmail: string;

    @Expose()
    fromName: string;

    @Expose()
    @Type(() => EmailRecipientResponseDto)
    recipients: EmailRecipientResponseDto[];

    @Expose()
    status: string;

    @Expose()
    direction: string;

    @Expose()
    sentAt: Date;

    @Expose()
    messageId: string;

    @Expose()
    createdAt: Date;
}
