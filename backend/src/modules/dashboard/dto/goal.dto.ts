import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GoalCadence, GoalObject, GoalStatus } from '../enums/goal.enum';

export class CreateGoalDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  name: string;

  @IsEnum(GoalObject)
  goalObject: GoalObject;

  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  targetAmount: number;

  @IsEnum(GoalCadence)
  cadence: GoalCadence;

  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ownerId?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pipelineId?: number | null;
}

export class UpdateGoalDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  name?: string;

  @IsOptional()
  @IsEnum(GoalObject)
  goalObject?: GoalObject;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @IsPositive()
  targetAmount?: number;

  @IsOptional()
  @IsEnum(GoalCadence)
  cadence?: GoalCadence;

  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;

  @IsOptional()
  @IsString()
  @MaxLength(3)
  currency?: string | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ownerId?: number | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pipelineId?: number | null;
}

export class ListGoalsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsEnum(GoalStatus)
  status?: GoalStatus;

  @IsOptional()
  @IsEnum(GoalObject)
  goalObject?: GoalObject;

  @IsOptional()
  @IsEnum(GoalCadence)
  cadence?: GoalCadence;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  ownerId?: number;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  pipelineId?: number;

  @IsOptional()
  @IsString()
  search?: string;
}
