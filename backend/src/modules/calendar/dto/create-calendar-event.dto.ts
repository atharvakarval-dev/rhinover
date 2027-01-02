import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateCalendarEventDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  conferenceUrl?: string;

  @IsNotEmpty()
  @IsDateString()
  startsAt: string;

  @IsNotEmpty()
  @IsDateString()
  endsAt: string;

  @IsOptional()
  @IsBoolean()
  isAllDay?: boolean;

  @IsOptional()
  @IsNumber()
  contactId?: number;

  @IsOptional()
  @IsNumber()
  companyId?: number;

  @IsOptional()
  @IsNumber()
  dealId?: number;

  @IsOptional()
  @IsNumber()
  leadId?: number;

  @IsOptional()
  @IsArray()
  attendeeEmails?: string[];
}
