import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class ConvertToDealDto {
  @IsInt()
  @IsNotEmpty()
  pipelineId: number;

  @IsInt()
  @IsNotEmpty()
  stageId: number;

  @IsString()
  @IsOptional()
  dealName?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsDateString()
  @IsOptional()
  closeDate?: Date;

  @IsInt()
  @IsOptional()
  ownerId?: number;

  // Company linking or creation
  @IsInt()
  @IsOptional()
  existingCompanyId?: number;

  @IsBoolean()
  @IsOptional()
  createCompany?: boolean;

  @IsString()
  @IsOptional()
  companyName?: string;

  // Contact linking or creation
  @IsInt()
  @IsOptional()
  existingContactId?: number;

  @IsBoolean()
  @IsOptional()
  createContact?: boolean;
}
