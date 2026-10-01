import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';
import { TrackableType } from '../enums/trackable-type.enum';

export class ListTimelineDto {
  @IsEnum(TrackableType)
  trackableType: TrackableType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  trackableId: number;

  @IsOptional()
  @IsString()
  cursor?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  take = 25;

  @IsOptional()
  @IsString()
  types?: string;
}
