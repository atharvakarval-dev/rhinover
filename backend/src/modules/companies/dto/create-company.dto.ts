import { Matches } from 'class-validator';
import { DOMAIN } from '../../../common/input-patterns';
import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsObject,
  IsEnum,
} from 'class-validator';
import { AccountStatus } from '../../../common/enums/crm.enum';

export class CreateCompanyDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsNumber()
  ownerId: number;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  @Matches(DOMAIN, { message: 'Invalid domain' })
  domain: string;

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
