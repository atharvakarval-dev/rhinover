import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsEnum,
} from 'class-validator';
import { AccountStatus } from '../../../common/enums/crm.enum';

export class CreateCompanyDto {
  @IsNumber()
  ownerId: number;

    @IsNotEmpty()
  name: string;

    @IsNotEmpty()
  domain: string;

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
