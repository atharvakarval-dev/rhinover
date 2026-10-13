import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';
import { CallType, CallStatus } from '../enums/call-log.enum';

export class ListCallLogsDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  take?: number = 50;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  skip?: number = 0;

  @IsOptional()
  @IsString()
  search?: string;

  @IsEnum(CallType)
  @IsOptional()
  type?: CallType;

  @IsEnum(CallStatus)
  @IsOptional()
  status?: CallStatus;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  leadId?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  dealId?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  contactId?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  companyId?: number;
}
