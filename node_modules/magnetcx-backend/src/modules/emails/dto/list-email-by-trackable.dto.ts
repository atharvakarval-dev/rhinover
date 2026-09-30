import { Type } from 'class-transformer';
import { IsInt, Max, Min } from 'class-validator';

export class ListEmailByTrackableDto {
    @IsInt()
    @Min(1)
    @Max(100)
    @Type(() => Number)
    take: number;

    @IsInt()
    @Min(0)
    @Type(() => Number)
    skip: number;
}
