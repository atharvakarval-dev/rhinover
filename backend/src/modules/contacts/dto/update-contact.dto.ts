import {
  IsString,
  IsEmail,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ContactStatus } from '../../../common/enums/crm.enum';

export class UpdateContactDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsNumber()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  firstName?: string;

  @IsString()
  @IsOptional()
  lastName?: string;

  @IsEmail()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  contactNumber?: string;

  @IsString()
  @IsOptional()
  jobTitle?: string;

  @IsString()
  @IsOptional()
  department?: string;

  @IsString()
  @IsOptional()
  companyName?: string;

  @IsNumber()
  @IsOptional()
  companyId?: number;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  country?: string;

  // Lead management
  @IsEnum(ContactStatus)
  @IsOptional()
  contactStatus?: string;

  @IsString()
  @IsOptional()
  nurtureReason?: string;

  @IsDateString()
  @IsOptional()
  reEngagementDate?: Date;

  @IsString()
  @IsOptional()
  disqualificationReason?: string;

  @IsString()
  @IsOptional()
  disqualificationNotes?: string;

  // Attribution
  @IsString()
  @IsOptional()
  originalSource?: string;

  @IsString()
  @IsOptional()
  originalSourceDetail?: string;

  @IsString()
  @IsOptional()
  latestSource?: string;

  @IsString()
  @IsOptional()
  latestSourceDetail?: string;

  @IsDateString()
  @IsOptional()
  nextActivityDate?: Date;
}
