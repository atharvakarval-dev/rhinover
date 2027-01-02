import { Matches } from 'class-validator';
import { PHONE } from '../../../common/input-patterns';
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
  @Matches(PHONE, { message: 'Invalid mobileNumber' })
  mobileNumber?: string;

  @IsString()
  @MinLength(8)
  password: string;
}
