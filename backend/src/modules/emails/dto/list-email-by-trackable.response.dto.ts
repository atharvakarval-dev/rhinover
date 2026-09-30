import { Expose, Type } from 'class-transformer';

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

class AttachmentDto {
    @Expose()
    id: number;

    @Expose()
    filename: string;

    @Expose()
    size: number;

    @Expose()
    contentType: string;
}

class RecipientDto {
    @Expose()
    recipientEmail: string;

    @Expose()
    type: string;
}

class EmailDto {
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
    status: string;

    @Expose()
    direction: string;

    @Expose()
    sentAt: Date;

    @Expose()
    messageId: string;

    @Expose()
    threadId: string;

    @Expose()
    createdAt: Date;

    @Expose({ name: 'sender' })
    @Type(() => UserDto)
    sender: UserDto;

    @Expose()
    @Type(() => RecipientDto)
    recipients: RecipientDto[];

    @Expose()
    @Type(() => AssociationDto)
    associations: AssociationDto[];

    @Expose()
    @Type(() => AttachmentDto)
    attachments: AttachmentDto[];
}

export class ListEmailByTrackableResponseDto {
    @Expose()
    @Type(() => EmailDto)
    emails: EmailDto[];

    @Expose()
    total: number;
}
