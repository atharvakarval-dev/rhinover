import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateTwilioSettingsDto {
  @IsOptional()
  @IsString()
  accountSid?: string;

  @IsOptional()
  @IsString()
  authToken?: string;

  @IsOptional()
  @IsString()
  apiKey?: string;

  @IsOptional()
  @IsString()
  apiSecret?: string;

  @IsOptional()
  @IsString()
  twimlAppSid?: string;

  @IsOptional()
  @IsString()
  defaultCallerId?: string;

  @IsOptional()
  @IsBoolean()
  recordCalls?: boolean;

  @IsOptional()
  @IsBoolean()
  enabled?: boolean;
}
