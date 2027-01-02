import { IsInt, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class ListDealsDto {
  @IsString()
  @IsOptional()
  search?: string;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  pipelineId?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  stageId?: number;

  @Type(() => Number)
  @IsInt()
  @IsOptional()
  ownerId?: number;

  @IsString()
  @IsOptional()
  priority?: string;

  @IsString()
  @IsOptional()
  type?: string;

  @IsOptional()
  archived?: boolean | string;

  @Type(() => Number)
  @IsInt()
  @Min(0)
  @IsOptional()
  skip?: number = 0;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  take?: number = 20;
}
