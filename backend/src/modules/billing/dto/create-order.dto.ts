import { IsIn, IsNotEmpty, IsString, IsOptional } from 'class-validator';

export class CreatePaymentOrderDto {
  @IsNotEmpty()
  @IsIn(['PRO', 'GROWTH'])
  plan: 'PRO' | 'GROWTH';

  @IsNotEmpty()
  @IsIn(['MONTHLY', 'YEARLY'])
  billingCycle: 'MONTHLY' | 'YEARLY';

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  customerEmail?: string;

  @IsOptional()
  @IsString()
  customerPhone?: string;
}
