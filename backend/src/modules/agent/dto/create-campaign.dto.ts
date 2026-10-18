import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsInt, Min, Max } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  targetAudience: string;

  @IsString()
  @IsNotEmpty()
  valueProposition: string;

  @IsBoolean()
  @IsOptional()
  requireApproval?: boolean;

  @IsInt()
  @Min(1)
  @Max(500)
  @IsOptional()
  maxDailySends?: number;
}
