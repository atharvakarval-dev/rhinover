import { IsString, IsEmail, IsOptional, IsNumber, IsNotEmpty } from 'class-validator';

export class OAuthUserDataDto {
    @IsNumber()
    @IsNotEmpty()
    id: number;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsOptional()
    @IsString()
    name?: string;

    @IsString()
    @IsNotEmpty()
    accessToken: string;

    @IsOptional()
    @IsString()
    refreshToken?: string;

    @IsOptional()
    @IsNumber()
    expiresIn?: number;
}
