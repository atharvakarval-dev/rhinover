import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateExotelSettingsDto {
  @IsString()
  @IsNotEmpty()
  accountSid: string;

  @IsString()
  @IsNotEmpty()
  apiKey: string;

  @IsString()
  @IsNotEmpty()
  apiToken: string;

  @IsString()
  @IsOptional()
  subdomain?: string;

  @IsString()
  @IsOptional()
  callerId?: string;

  @IsBoolean()
  @IsOptional()
  recordCalls?: boolean;

  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}

export class InitiateExotelCallDto {
  @IsString()
  @IsNotEmpty()
  toNumber: string;

  @IsOptional()
  leadId?: number;

  @IsOptional()
  dealId?: number;

  @IsOptional()
  contactId?: number;
}
