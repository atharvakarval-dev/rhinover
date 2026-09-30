import { IsEmail, IsString, MinLength, IsOptional } from 'class-validator';

export class RegisterDto {
    @IsEmail()
    email: string;

    @IsString()
    @MinLength(1)
    firstName?: string;

    @IsString()
    lastName?: string;

    @IsString()
    @IsOptional()
    countryCode?: string = '+91';

    @IsString()
    mobileNumber?: string;

    @IsString()
    @MinLength(8)
    password: string;   
}