import { Type } from 'class-transformer';
import { IsInt, IsOptional } from 'class-validator';

export class ListWhatsAppMessagesDto {
  @IsInt()
  @IsOptional()
  @Type(() => Number)
  leadId?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  dealId?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  contactId?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  take?: number;

  @IsInt()
  @IsOptional()
  @Type(() => Number)
  skip?: number;
}
