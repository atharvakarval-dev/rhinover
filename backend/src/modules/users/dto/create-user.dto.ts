import { IsString, IsOptional, Matches, IsEmail } from 'class-validator';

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

  @Matches(/^(Admin|Member|custom:[1-9]\d{0,9})$/, { message: "Choose a valid workspace role." })
  role: string;
}
