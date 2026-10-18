import { IsString, IsEmail, IsOptional, IsNotEmpty } from 'class-validator';

export class SubmitDealDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  requirement?: string;

  @IsString()
  @IsOptional()
  visitorId?: string;

  @IsString()
  @IsOptional()
  sessionId?: string;

  @IsOptional()
  metadata?: Record<string, any>;
}
