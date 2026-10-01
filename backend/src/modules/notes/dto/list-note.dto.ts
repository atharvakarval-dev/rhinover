import { Type } from 'class-transformer';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  ValidateNested,
} from 'class-validator';

class ListNoteFilterDto {
  @IsOptional()
  @IsString()
  query?: string;
}

export class ListNoteDto {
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
  @Type(() => ListNoteFilterDto)
  filter?: ListNoteFilterDto;
}
