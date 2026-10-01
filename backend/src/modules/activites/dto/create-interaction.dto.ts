import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  Min,
} from 'class-validator';
import { InteractionType } from '../enums/interaction-type.enum';
import { TrackableType } from '../enums/trackable-type.enum';

export class CreateInteractionDto {
  @IsEnum(TrackableType)
  trackableType: TrackableType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  trackableId: number;

  @IsEnum(InteractionType)
  type: InteractionType;

  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  outcome: string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(86400)
  durationSeconds: number;

  @IsOptional()
  @IsUrl({ require_protocol: true, protocols: ['http', 'https'] })
  recordingUrl?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
