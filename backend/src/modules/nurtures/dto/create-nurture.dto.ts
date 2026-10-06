import {
  IsNumber,
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
} from 'class-validator';
import {
  NurturePriority,
  NurtureStatus,
} from '../entities/nurture-enrollment.entity';

export class CreateNurtureDto {
  @IsNumber()
  @IsOptional()
  contactId?: number;

  @IsNumber()
  @IsOptional()
  companyId?: number;

  @IsNumber()
  @IsOptional()
  dealId?: number;

  @IsNumber()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  reason?: string;

  @IsEnum(NurturePriority)
  @IsOptional()
  priority?: NurturePriority;

  @IsDateString()
  @IsOptional()
  nextNurtureAt?: Date;

  @IsString()
  @IsOptional()
  notes?: string;

  @IsNumber()
  @IsOptional()
  sequenceId?: number;
}
