import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  Max,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { TrackableType } from '../enums/trackable-type.enum';
import { ActionType } from '../enums/action-type.enum';
import { RecipientType } from '../enums/recipient-type.enum';

class FilterDto {
  @ValidateIf((filterObject: FilterDto) => Boolean(filterObject.trackableType))
  @IsInt()
  @Type(() => Number)
  trackableId?: number;

  @ValidateIf((filterObject: FilterDto) => Boolean(filterObject.trackableId))
  @IsEnum(TrackableType)
  trackableType?: TrackableType;

  @IsOptional()
  @IsEnum(ActionType)
  action?: ActionType;

  @IsOptional()
  @IsInt()
  @Type(() => Number)
  ownerId?: number;

  @ValidateIf((filterObject: FilterDto) => Boolean(filterObject.recipientType))
  @IsInt()
  @Type(() => Number)
  recipientId?: number;

  @ValidateIf((filterObject: FilterDto) => Boolean(filterObject.recipientId))
  @IsEnum(RecipientType)
  recipientType?: RecipientType;
}

export class ListActivityDto {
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
