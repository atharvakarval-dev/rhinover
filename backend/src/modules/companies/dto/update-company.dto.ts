import {
  IsString,
  IsOptional,
  IsNumber,
  IsEnum,
  IsBoolean,
} from 'class-validator';
import { AccountStatus } from '../../../common/enums/crm.enum';

export class UpdateCompanyDto {
  @IsNumber()
  @IsOptional()
  ownerId?: number;

    @IsOptional()
  name?: string;

    @IsOptional()
  domain?: string;

    @IsOptional()
  industry?: string;

    @IsOptional()
  city?: string;

    @IsOptional()
  state?: string;

    @IsOptional()
  country?: string;

  // Firmographic & segmentation
    @IsOptional()
  employeeSize?: string;

    @IsOptional()
  targetSegment?: string;

    @IsOptional()
  accountTier?: string;

  @IsEnum(AccountStatus)
  @IsOptional()
  accountStatus?: string;

            @IsOptional()
  strategicLogo?: boolean;
}
