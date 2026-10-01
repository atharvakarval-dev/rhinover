import { Transform, Type } from 'class-transformer';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';
import { Priority } from '../enums/priority.enum';
import { Type as TaskType } from '../enums/type.enum';
import { Status } from '../enums/status.enum';
import { IsValidRange } from 'src/common/decorators/is-valid-range.decorator';
import { TransformFnParams } from 'class-transformer';

@IsValidRange('min', 'max')
class DueOnFilterDto {
  @IsOptional()
  @IsDateString()
  @Transform(({ value }: TransformFnParams) => {
    const normalizedValue: unknown = value;
    return normalizedValue === '' ? null : normalizedValue;
  })
  min?: Date;

  @IsOptional()
  @IsDateString()
  @Transform(({ value }: TransformFnParams) => {
    const normalizedValue: unknown = value;
    return normalizedValue === '' ? null : normalizedValue;
  })
  max?: Date;
}

class FilterDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsEnum(Status)
  status?: Status;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  assignedTo?: number;

  @IsOptional()
  @IsEnum(TaskType)
  type?: TaskType;

  @IsOptional()
  @IsEnum(Priority)
  priority?: Priority;

  @IsOptional()
  @ValidateNested()
  @Type(() => DueOnFilterDto)
  dueOn?: DueOnFilterDto;
}

export class ListTaskDto {
  @IsInt()
  @Min(1)
  @Max(100)
  @Type(() => Number)
  take: number;

  @IsInt()
  @Min(0)
  @Type(() => Number)
  skip: number;

  @IsOptional()
  @ValidateNested()
  @Type(() => FilterDto)
  filter?: FilterDto;
}
