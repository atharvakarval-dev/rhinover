import { PartialType } from '@nestjs/mapped-types';
import { CreateNurtureDto } from './create-nurture.dto';
import {
  IsEnum,
  IsOptional,
  IsDateString,
  IsString,
  IsNumber,
} from 'class-validator';
import { NurtureStatus } from '../entities/nurture-enrollment.entity';

export class UpdateNurtureDto extends PartialType(CreateNurtureDto) {
  @IsEnum(NurtureStatus)
  @IsOptional()
  status?: NurtureStatus;

  @IsDateString()
  @IsOptional()
  snoozedUntil?: Date;

  @IsString()
  @IsOptional()
  exitReason?: string;

  @IsNumber()
  @IsOptional()
  score?: number;
}
