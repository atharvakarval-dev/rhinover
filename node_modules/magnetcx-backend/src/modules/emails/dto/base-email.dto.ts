import { IsEmail, IsNotEmpty, IsString, IsOptional, IsIn, IsArray, ValidateNested, IsInt, IsPositive, IsEnum, IsObject } from 'class-validator';
import { Type } from 'class-transformer';
import { TrackableType } from '../enums/trackable-type.enum';

export class EmailAssociationDto {
    @IsInt()
    @IsPositive()
    trackableId: number;

    @IsEnum(TrackableType)
    @IsNotEmpty()
    trackableType: TrackableType;
}

export class EmailAttachmentDto {
    @IsString()
    @IsNotEmpty()
    filename: string;

    @IsString()
    @IsNotEmpty()
    content: string;

    @IsOptional()
    @IsString()
    contentType?: string;
}

export class BaseEmailDto {
    @IsArray()
    @IsEmail({}, { each: true })
    @IsNotEmpty()
    to: string[];

    @IsString()
    @IsOptional()
    subject?: string;

    @IsString()
    @IsNotEmpty()
    body: string;

    @IsOptional()
    @IsObject()
    bodyJson?: Record<string, unknown>;

    @IsOptional()
    @IsArray()
    @IsEmail({}, { each: true })
    cc?: string[];

    @IsOptional()
    @IsArray()
    @IsEmail({}, { each: true })
    bcc?: string[];

    @IsOptional()
    @IsString()
    fromName?: string;

    @IsOptional()
    @IsString()
    provider?: string;

    @IsOptional()
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => EmailAttachmentDto)
    attachments?: EmailAttachmentDto[];

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    accountId?: number;

    @IsOptional()
    @IsEmail()
    fromEmail?: string;

    @IsOptional()
    @IsArray()
    @Type(() => EmailAssociationDto)
    associations?: EmailAssociationDto[];
}
