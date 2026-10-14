import { IsBoolean, IsOptional, IsString, IsUrl } from 'class-validator';

export class UpdateErpnextSettingsDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsOptional()
  @IsString()
  erpnextSiteUrl?: string;

  @IsOptional()
  @IsString()
  apiKey?: string;

  @IsOptional()
  @IsString()
  apiSecret?: string;

  @IsOptional()
  @IsString()
  company?: string;

  @IsOptional()
  @IsString()
  customerGroup?: string;

  @IsOptional()
  @IsString()
  defaultPriceList?: string;

  @IsOptional()
  @IsBoolean()
  syncProducts?: boolean;

  @IsOptional()
  @IsBoolean()
  autoCreateCustomerOnWon?: boolean;

  @IsOptional()
  @IsString()
  webhookSecret?: string;
}
