import { IsString, IsOptional, IsEnum, IsBoolean } from 'class-validator';
import { OrganizationRole } from 'src/modules/organizations/enums/organization-role.enum';

export class UpdateUserDto {
    @IsString()
    firstName: string;

    @IsString()
    @IsOptional()
    lastName: string;

    @IsEnum(OrganizationRole)
    role: OrganizationRole;

    @IsString()
    @IsOptional()
    countryCode: string;

    @IsString()
    @IsOptional()
    mobileNumber: string;

    @IsBoolean()
    @IsOptional()
    isActive: boolean;

    @IsString()
    @IsOptional()
    calendlyPat?: string;
}
