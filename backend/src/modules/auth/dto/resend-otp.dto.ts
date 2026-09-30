import { IsEmail, IsEnum } from 'class-validator';
import { OtpType } from '../enums/otp-type.enum';

export class ResendOtpDto {
    @IsEmail()
    email: string;

    @IsEnum(OtpType)
    type: OtpType;
}
