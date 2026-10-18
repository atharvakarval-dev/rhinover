import {
  IsArray,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class TrackEventItemDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  eventType: string; // 'page_view' | 'dwell_time' | 'click' | 'form_submit' | 'custom'

  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  path: string;

  @IsString()
  @IsOptional()
  @MaxLength(1024)
  url?: string;

  @IsString()
  @IsOptional()
  @MaxLength(256)
  title?: string;

  @IsString()
  @IsOptional()
  @MaxLength(512)
  referrer?: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  utmSource?: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  utmMedium?: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  utmCampaign?: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  utmTerm?: string;

  @IsString()
  @IsOptional()
  @MaxLength(128)
  utmContent?: string;

  @IsInt()
  @IsOptional()
  dwellTimeMs?: number;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;

  @IsOptional()
  occurredAt?: string | Date;
}

export class TrackEventsDto {
  @IsString()
  @IsNotEmpty()
  @Length(8, 64)
  visitorId: string;

  @IsString()
  @IsOptional()
  @MaxLength(64)
  sessionId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TrackEventItemDto)
  events: TrackEventItemDto[];

  @IsObject()
  @IsOptional()
  firstTouch?: Record<string, any>;

  @IsObject()
  @IsOptional()
  lastTouch?: Record<string, any>;

  @IsObject()
  @IsOptional()
  metadata?: Record<string, any>;
}
