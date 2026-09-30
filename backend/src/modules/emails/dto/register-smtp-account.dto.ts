import { IsEmail, IsNotEmpty, IsString, IsOptional, IsInt, IsBoolean, Min, Max, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class ImapSettingsDto {
    @IsString()
    @IsNotEmpty()
    host: string;

    @IsInt()
    @Min(1)
    @Max(65535)
    @Type(() => Number)
    port: number;

    @IsOptional()
    @IsString()
    username?: string;

    @IsOptional()
    @IsString()
    password?: string;
}

export class SmtpSettingsDto {
    @IsString()
    @IsNotEmpty()
    host: string;

    @IsInt()
    @Min(1)
    @Max(65535)
    @Type(() => Number)
    port: number;

    @IsOptional()
    @IsString()
    username?: string;

    @IsOptional()
    @IsString()
    password?: string;
}

export class RegisterSmtpAccountDto {
    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsOptional()
    password?: string;

    @ValidateNested()
    @Type(() => ImapSettingsDto)
    @IsNotEmpty()
    imap: ImapSettingsDto;

    @ValidateNested()
    @Type(() => SmtpSettingsDto)
    @IsNotEmpty()
    smtp: SmtpSettingsDto;

    @IsOptional()
    @IsBoolean()
    @Type(() => Boolean)
    useSameCredentials?: boolean;

    @IsOptional()
    @IsBoolean()
    @Type(() => Boolean)
    trustInvalidCertificate?: boolean;
}
