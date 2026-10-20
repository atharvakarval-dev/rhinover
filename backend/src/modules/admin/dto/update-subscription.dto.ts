import { IsEnum, IsOptional, IsString, IsNumber } from 'class-validator';

export class UpdateSubscriptionDto {
  @IsEnum(['FREE', 'PRO', 'GROWTH', 'CUSTOM'])
  plan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';

  @IsOptional()
  @IsEnum(['ACTIVE', 'EXPIRED', 'TRIAL', 'CANCELLED'])
  status?: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';

  @IsOptional()
  @IsEnum(['MONTHLY', 'YEARLY'])
  billingCycle?: 'MONTHLY' | 'YEARLY';

  @IsOptional()
  @IsString()
  amountRupees?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @IsNumber()
  maxUsers?: number;

  @IsOptional()
  @IsNumber()
  maxPipelines?: number;
}
