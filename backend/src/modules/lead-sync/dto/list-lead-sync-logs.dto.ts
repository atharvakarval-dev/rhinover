import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { LeadSyncStatus } from '../entities/lead-sync-log.entity';

export class ListLeadSyncLogsDto {
  @IsEnum(LeadSyncStatus)
  @IsOptional()
  status?: LeadSyncStatus;

  @IsString()
  @IsOptional()
  formId?: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  page?: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  limit?: number = 50;
}
