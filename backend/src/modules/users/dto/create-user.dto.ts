import { IsString, IsOptional, IsEnum, IsEmail } from 'class-validator';
import { OrganizationRole } from '../../organizations/enums/organization-role.enum';

export class CreateUserDto {
    @IsEmail()
    email: string;

    @IsString()
    firstName: string;

    @IsString()
    @IsOptional()
    lastName?: string;

    @IsString()
    @IsOptional()
    mobileNumber?: string;

    @IsEnum(OrganizationRole)
    role: OrganizationRole;
}
