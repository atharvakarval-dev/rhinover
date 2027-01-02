import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LeadStatus, LeadTemperature } from '../enums/lead-status.enum';

export class SearchLeadDto {
  @IsString()
  @IsOptional()
  search?: string;

  @IsEnum(LeadStatus)
  @IsOptional()
  status?: LeadStatus;

  @IsEnum(LeadTemperature)
  @IsOptional()
  temperature?: LeadTemperature;

  @IsString()
  @IsOptional()
  source?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  ownerId?: number;

  @IsOptional()
  converted?: boolean | string;

  @IsOptional()
  archived?: boolean | string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  skip?: number = 0;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  take?: number = 20;
}
