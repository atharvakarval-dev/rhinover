import { IsString, MinLength, IsOptional } from 'class-validator';

export class CreateOrganizationDto {
    @IsString()
    @MinLength(3)
    name: string;

    @IsOptional()
    @IsString()
    phoneNumber?: string;

    @IsOptional()
    @IsString()
    website?: string;

    @IsOptional()
    @IsString()
    industry?: string;

    @IsOptional()
    @IsString()
    teamSize?: string;
}