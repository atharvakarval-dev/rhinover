import { Type } from 'class-transformer';
import { IsDefined, IsInt, IsNotEmptyObject, IsOptional, IsString, Max, Min, ValidateNested, ValidateIf, IsDateString } from 'class-validator';
import { IsValidRange } from 'src/common/decorators/is-valid-range.decorator';

@IsValidRange('from', 'to')
class DateDto {
    @ValidateIf((filterObject) => filterObject.to)
    @IsDateString()
    from?: Date;

    @ValidateIf((filterObject) => filterObject.from)
    @IsDateString()
    to?: Date;
}

class FilterDto {
    @IsOptional()
    @IsString()
    query?: string;

    @IsInt()
    @Min(1)
    @Type(() => Number)
    stageId: number;

    @IsOptional()
    @IsInt()
    @Type(() => Number)
    ownerId?: number;

    @IsOptional()
    @ValidateNested()
    @Type(() => DateDto)
    createdAt?: DateDto
}

export class KanbanDealDto {
    @IsInt()
    @Min(5)
    @Max(10000)
    @Type(() => Number)
    take: number = 5;

    @IsInt()
    @Min(0)
    @Type(() => Number)
    skip: number = 0;

    @IsDefined()
    @IsNotEmptyObject()
    @ValidateNested()
    @Type(() => FilterDto)
    filter: FilterDto;
}