import {
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  IsObject,
  IsInt,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { LeadStatus, LeadTemperature } from '../enums/lead-status.enum';

export class CreateLeadDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsString()
  @IsOptional()
  leadName?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  jobTitle?: string;

  @IsString()
  @IsOptional()
  companyName?: string;

  @IsString()
  @IsOptional()
  website?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsString()
  @IsOptional()
  territory?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsBoolean()
  @IsOptional()
  autoRoute?: boolean;

  @IsString()
  @IsOptional()
  source?: string;

  @IsEnum(LeadStatus)
  @IsOptional()
  status?: LeadStatus;

  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  leadScore?: number;

  @IsEnum(LeadTemperature)
  @IsOptional()
  leadTemperature?: LeadTemperature;

  @IsString()
  @IsOptional()
  annualRevenue?: string;

  @IsString()
  @IsOptional()
  noOfEmployees?: string;

  @IsInt()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  lostReason?: string;

  @IsString()
  @IsOptional()
  lostNotes?: string;
}
