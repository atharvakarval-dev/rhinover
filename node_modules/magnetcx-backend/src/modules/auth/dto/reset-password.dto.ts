import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class ResetPasswordDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(6)
    @MaxLength(6)
    otpCode: string;

    @IsString()
    @MinLength(8)
    newPassword: string;
}