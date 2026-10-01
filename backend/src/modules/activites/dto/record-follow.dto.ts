import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsPositive } from 'class-validator';
import { TrackableType } from '../enums/trackable-type.enum';

export class RecordFollowDto {
  @IsEnum(TrackableType)
  trackableType: TrackableType;

  @Type(() => Number)
  @IsInt()
  @IsPositive()
  trackableId: number;
}
