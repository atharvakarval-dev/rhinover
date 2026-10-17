import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateWhatsAppSettingsDto {
  @IsString()
  @IsOptional()
  wabaId?: string;

  @IsString()
  @IsOptional()
  phoneNumberId?: string;

  @IsString()
  @IsOptional()
  accessToken?: string;

  @IsString()
  @IsOptional()
  webhookVerifyToken?: string;

  @IsString()
  @IsOptional()
  businessPhoneNumber?: string;

  @IsBoolean()
  @IsOptional()
  enabled?: boolean;

  @IsBoolean()
  @IsOptional()
  autoReplyEnabled?: boolean;

  @IsString()
  @IsOptional()
  autoReplyTemplate?: string;
}
