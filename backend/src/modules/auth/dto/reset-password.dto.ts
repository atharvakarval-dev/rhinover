import { IsEmail, IsString, MinLength, Matches, IsByteLength } from 'class-validator';

export class ResetPasswordDto {
  @IsEmail()
  email: string;

  @IsString()
  @Matches(/^\d{6}$/, { message: "Enter the six-digit code." })
  otpCode: string;

  @IsString()
  @MinLength(8)
  @IsByteLength(8, 72)
  newPassword: string;
}
