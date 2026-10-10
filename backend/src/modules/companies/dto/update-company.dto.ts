import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsBoolean,
  IsObject,
} from 'class-validator';
import { AccountStatus } from '../../../common/enums/crm.enum';

export class UpdateCompanyDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsNumber()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  name?: string;

  @IsString()
  @IsOptional()
  domain?: string;

  @IsString()
  @IsOptional()
  industry?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  country?: string;

  // Firmographic & segmentation
  @IsString()
  @IsOptional()
  employeeSize?: string;

  @IsString()
  @IsOptional()
  targetSegment?: string;

  @IsString()
  @IsOptional()
  accountTier?: string;

  @IsEnum(AccountStatus)
  @IsOptional()
  accountStatus?: string;

  @IsBoolean()
  @IsOptional()
  strategicLogo?: boolean;
}
