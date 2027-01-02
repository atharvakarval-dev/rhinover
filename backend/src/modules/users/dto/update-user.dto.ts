import { IsString, IsOptional, Matches, IsBoolean } from 'class-validator';

export class UpdateUserDto {
  @IsString()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName: string;

  @IsOptional()
  @Matches(/^(Admin|Member|custom:[1-9]\d{0,9})$/, { message: "Choose a valid workspace role." })
  role?: string;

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
