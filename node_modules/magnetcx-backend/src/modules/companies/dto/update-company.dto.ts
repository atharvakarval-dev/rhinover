import { IsString, IsOptional, IsNumber, IsIn, IsEnum, IsBoolean } from 'class-validator';

export class UpdateCompanyDto {
    @IsNumber()
    @IsOptional()
    ownerId?: number;

    @IsString()
    @IsOptional()
    name?: string;

    @IsString()
    @IsOptional()
    domain?: string;

    @IsString()
    @IsOptional()
    industry?: string;

    @IsString()
    @IsOptional()
    city?: string;

    @IsString()
    @IsOptional()
    state?: string;

    @IsString()
    @IsOptional()
    country?: string;

    // Firmographic & segmentation
    @IsString()
    @IsOptional()
    employeeSize?: string;

    @IsString()
    @IsOptional()
    targetSegment?: string;

    @IsString()
    @IsOptional()
    accountTier?: string;

    @IsString()
    @IsOptional()
    accountStatus?: string;

    @IsString()
    @IsOptional()
    primaryUseCase?: string;

    @IsString()
    @IsOptional()
    primaryPain?: string;

    @IsBoolean()
    @IsOptional()
    strategicLogo?: boolean;
}
