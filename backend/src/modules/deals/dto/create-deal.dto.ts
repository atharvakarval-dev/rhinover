import {
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsNotEmpty,
  IsArray,
  IsInt,
  IsBoolean,
  IsObject,
} from 'class-validator';

export class CreateDealDto {
  @IsObject()
  @IsOptional()
  customValues?: Record<string, unknown>;

  @IsString()
  @IsNotEmpty()
  name: string;

  @IsInt()
  @IsNotEmpty()
  pipelineId: number;

  @IsInt()
  @IsNotEmpty()
  stageId: number;

  @IsInt()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsDateString()
  @IsOptional()
  closeDate?: Date;

  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  priority?: string;

  // Next Steps
  @IsString()
  @IsOptional()
  nextStep?: string;

  @IsDateString()
  @IsOptional()
  nextStepDate?: Date;

  // Qualification

  // Technical / Contract

  @IsInt()
  @IsOptional()
  probability?: number;

  @IsNumber()
  @IsOptional()
  expectedDealValue?: number;

  @IsString()
  @IsOptional()
  closedLostReason?: string;

  @IsString()
  @IsOptional()
  closedLostNotes?: string;

  @IsArray()
  @IsOptional()
  items?: any[];

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  companyIds?: number[];

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  contactIds?: number[];
}
