import {
  IsString,
  IsNumber,
  IsOptional,
  IsDateString,
  IsNotEmpty,
  IsArray,
  IsInt,
  IsBoolean,
} from 'class-validator';

export class CreateDealDto {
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

    @IsOptional()
  currency?: string;

  @IsNumber()
  @IsOptional()
  amount?: number;

    @IsOptional()
  closeDate?: Date;

    @IsOptional()
  type?: string;

    @IsOptional()
  priority?: string;

  // Next Steps
    @IsOptional()
  nextStep?: string;

    @IsOptional()
  nextStepDate?: Date;

  // Qualification
                        @IsOptional()

  // Technical / Contract
                    @IsOptional()
  closedLostReason?: string;

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  companyIds?: number[];

  @IsArray()
  @IsInt({ each: true })
  @IsOptional()
  contactIds?: number[];
}
