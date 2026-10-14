import { IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SendWhatsAppMessageDto {
  @IsString()
  @IsNotEmpty()
  toNumber: string;

  @IsString()
  @IsNotEmpty()
  body: string;

  @IsString()
  @IsOptional()
  templateName?: string;

  @IsString()
  @IsOptional()
  mediaUrl?: string;

  @IsString()
  @IsOptional()
  mediaType?: string;

  @IsInt()
  @IsOptional()
  leadId?: number;

  @IsInt()
  @IsOptional()
  dealId?: number;

  @IsInt()
  @IsOptional()
  contactId?: number;
}
