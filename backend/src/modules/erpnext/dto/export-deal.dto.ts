import { IsIn, IsOptional, IsString } from 'class-validator';

export class ExportDealToQuotationDto {
  @IsOptional()
  @IsIn(['Customer', 'Lead'])
  quotationTo?: 'Customer' | 'Lead';

  @IsOptional()
  @IsString()
  partyName?: string;

  @IsOptional()
  @IsString()
  validTill?: string;
}

export class ExportDealToInvoiceDto {
  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsString()
  dueDate?: string;
}
