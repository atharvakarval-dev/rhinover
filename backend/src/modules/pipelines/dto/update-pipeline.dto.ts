import {
  IsString,
  IsArray,
  MinLength,
  ValidateNested,
  ArrayMinSize,
  IsNumber,
  Min,
  Max,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsUniqueBy } from 'src/common/decorators/is-unique-by.decorator';

export class StageDto {
  @IsOptional()
  @IsNumber()
  id: number;

  @IsString()
  @MinLength(1)
  name: string;

  @IsNumber()
  sequenceNo: number;

  @IsNumber()
  @Min(0)
  @Max(100)
  probability: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  maxDwellHours?: number | null;
}

export class UpdatePipelineDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsArray()
  @ArrayMinSize(2)
  @ValidateNested({ each: true })
  @IsUniqueBy('name')
  @Type(() => StageDto)
  stages: StageDto[];
}
