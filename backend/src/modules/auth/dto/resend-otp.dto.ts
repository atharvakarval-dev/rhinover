import { IsEmail, IsIn } from 'class-validator';
import { OtpType, OtpTypeValues } from '../enums/otp-type.enum';

export class ResendOtpDto {
  @IsEmail()
  email: string;

  @IsIn(OtpTypeValues)
  type: OtpType;
}
