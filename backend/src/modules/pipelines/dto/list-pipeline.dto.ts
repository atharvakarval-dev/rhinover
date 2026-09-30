  import { Type } from 'class-transformer';
import { IsNumber, IsOptional, IsString, Max, Min, ValidateNested } from 'class-validator';

class FilterDto {
    @IsOptional()
    @IsString()
    query?: string;
}

export class ListPipelineDto {
    
    @IsNumber()
    @Min(1)
    @Max(100)
    @Type(() => Number)
    take: number;

    @IsNumber()
    @Min(0)
    @Type(() => Number)
    skip: number;

    @IsOptional()
    @ValidateNested()
    @Type(() => FilterDto)
    filter?: FilterDto;
}
