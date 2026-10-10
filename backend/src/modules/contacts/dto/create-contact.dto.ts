import {
  IsString,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  IsNumber,
  IsDateString,
  IsEnum,
  IsObject,
} from 'class-validator';
import { ContactStatus } from '../../../common/enums/crm.enum';

export class CreateContactDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsNumber()
  ownerId: number;

  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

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
