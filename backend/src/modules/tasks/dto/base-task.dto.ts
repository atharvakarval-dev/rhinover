import {
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsPositive,
  IsString,
  ValidateNested,
} from 'class-validator';
import { Type as TaskType } from '../enums/type.enum';
import { Priority } from '../enums/priority.enum';
import { Type } from 'class-transformer';
import { TrackableType } from '../enums/trackable-type.enum';
import { RecurrenceRule } from '../enums/recurrence-rule.enum';

export class TaskAssociationDto {
  @IsInt()
  @IsPositive()
  trackableId: number;

  @IsEnum(TrackableType)
  @IsNotEmpty()
  trackableType: TrackableType;
}

export class BaseTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsEnum(TaskType)
  @IsNotEmpty()
  type: TaskType;

  @IsEnum(Priority)
  @IsNotEmpty()
  priority: Priority;

  @IsInt()
  @IsPositive()
  @IsOptional()
  assignedTo?: number;

  @IsDateString()
  @IsNotEmpty()
  dueOn: Date;

  @IsDateString()
  @IsOptional()
  remindAt?: Date;

  @IsEnum(RecurrenceRule)
  @IsOptional()
  recurrenceRule?: RecurrenceRule;

  @IsDateString()
  @IsOptional()
  recurrenceUntil?: Date;

  @IsString()
  @IsOptional()
  note?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => TaskAssociationDto)
  @IsOptional()
  associations?: TaskAssociationDto[];
}
