import { Type } from 'class-transformer';
import {
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

class FilterDto {
  @IsOptional()
  @IsString()
  query?: string;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  ownerId?: number;

  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  companyId?: number;

  @IsOptional()
  archived?: boolean | string;
}

export class ListContactDto {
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
