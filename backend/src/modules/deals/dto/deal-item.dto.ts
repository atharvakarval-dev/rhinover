import { IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class DealItemDto {
  @IsNumber()
  @IsOptional()
  id?: number;

  @IsNumber()
  @IsOptional()
  productId?: number;

  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsNumber()
  @Min(0)
  @IsOptional()
  quantity?: number = 1;

  @IsNumber()
  @Min(0)
  @IsOptional()
  unitPrice?: number = 0;

  @IsNumber()
  @Min(0)
  @IsOptional()
  discountPercentage?: number = 0;

  @IsNumber()
  @Min(0)
  @IsOptional()
  taxPercentage?: number = 0;

  @IsNumber()
  @IsOptional()
  amount?: number;
}
