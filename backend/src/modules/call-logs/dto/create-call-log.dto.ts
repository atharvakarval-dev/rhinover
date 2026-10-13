import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
  Max,
  IsDateString,
} from 'class-validator';
import { Type } from 'class-transformer';
import { CallType, CallStatus, TelephonyMedium } from '../enums/call-log.enum';

export class CreateCallLogDto {
  @IsEnum(CallType)
  @IsOptional()
  type?: CallType = CallType.OUTGOING;

  @IsEnum(CallStatus)
  @IsOptional()
  status?: CallStatus = CallStatus.COMPLETED;

  @IsEnum(TelephonyMedium)
  @IsOptional()
  telephonyMedium?: TelephonyMedium = TelephonyMedium.MANUAL;

  @IsString()
  @IsOptional()
  fromNumber?: string;

  @IsString()
  @IsOptional()
  toNumber?: string;

  @IsString()
  @IsOptional()
  callerName?: string;

  @IsString()
  @IsOptional()
  receiverName?: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(86400)
  @IsOptional()
  duration?: number = 0; // seconds

  @IsDateString()
  @IsOptional()
  startTime?: string;

  @IsDateString()
  @IsOptional()
  endTime?: string;

  @IsString()
  @IsOptional()
  recordingUrl?: string;

  @IsString()
  @IsOptional()
  notes?: string;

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
