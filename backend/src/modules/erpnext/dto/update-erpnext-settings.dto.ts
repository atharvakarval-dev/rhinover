import { IsBoolean, IsOptional, IsString, IsUrl, Matches } from 'class-validator';

export class UpdateErpnextSettingsDto {
  @IsOptional()
  @IsBoolean()
  enabled?: boolean;

  @IsString()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true })
  erpnextSiteUrl: string;

  @IsString()
  @Matches(/\S/)
  apiKey: string;

  @IsString()
  @Matches(/\S/)
  apiSecret: string;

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
