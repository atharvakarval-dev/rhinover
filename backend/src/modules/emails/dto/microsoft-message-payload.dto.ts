import { Type } from 'class-transformer';
import { IsBoolean, IsString, IsArray, ValidateNested, IsOptional, IsNotEmpty } from 'class-validator';

class EmailAddressDto {
    @IsString()
    @IsNotEmpty()
    address: string;
}

class RecipientDto {
    @ValidateNested()
    @Type(() => EmailAddressDto)
    @IsNotEmpty()
    emailAddress: EmailAddressDto;
}

class MessageBodyDto {
    @IsString()
    @IsNotEmpty()
    contentType: string;

    @IsString()
    @IsNotEmpty()
    content: string;
}

class InternetMessageHeaderDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    value: string;
}

class AttachmentDto {
    @IsString()
    @IsNotEmpty()
    '@odata.type': string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsString()
    @IsNotEmpty()
    contentBytes: string;

    @IsString()
    @IsNotEmpty()
    contentType: string;
}

class SingleValueExtendedPropertyDto {
    @IsString()
    @IsNotEmpty()
    id: string;

    @IsString()
    @IsNotEmpty()
    value: string;
}

class MessageDto {
    @IsString()
    @IsNotEmpty()
    subject: string;

    @ValidateNested()
    @Type(() => MessageBodyDto)
    @IsNotEmpty()
    body: MessageBodyDto;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RecipientDto)
    @IsNotEmpty()
    toRecipients: RecipientDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RecipientDto)
    ccRecipients: RecipientDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => RecipientDto)
    bccRecipients: RecipientDto[];

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => InternetMessageHeaderDto)
    @IsNotEmpty()
    internetMessageHeaders: InternetMessageHeaderDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => AttachmentDto)
    attachments?: AttachmentDto[];

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => SingleValueExtendedPropertyDto)
    singleValueExtendedProperties?: SingleValueExtendedPropertyDto[];
}

export class MicrosoftMessagePayloadDto {
    @ValidateNested()
    @Type(() => MessageDto)
    @IsNotEmpty()
    message: MessageDto;

    @IsBoolean()
    @IsNotEmpty()
    saveToSentItems: boolean;
}
