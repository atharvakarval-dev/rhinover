import { IsOptional, IsString, IsNumber, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export enum DateRange {
  THIS_WEEK = 'THIS_WEEK',
  THIS_MONTH = 'THIS_MONTH',
  THIS_QUARTER = 'THIS_QUARTER',
  CUSTOM = 'CUSTOM',
}

export class DashboardAnalyticsQueryDto {
  @IsOptional()
  @IsEnum(DateRange)
  dateRange?: DateRange;

  @IsOptional()
  @IsString()
  startDate?: string;

  @IsOptional()
  @IsString()
  endDate?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  pipelineId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  ownerId?: number;
}
