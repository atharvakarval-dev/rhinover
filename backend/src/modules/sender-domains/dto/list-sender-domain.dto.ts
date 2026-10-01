import {
  IsOptional,
  IsEnum,
  IsString,
  Min,
  Max,
  ValidateNested,
  IsInt,
} from 'class-validator';
import { Type } from 'class-transformer';
import { Status } from '../enums/status.enum';
import { ServiceProvider } from '../enums/service-provider.enum';

class FilterDto {
  @IsEnum(Status)
  @IsOptional()
  status?: Status;

  @IsEnum(ServiceProvider)
  @IsOptional()
  serviceProvider?: ServiceProvider;

  @IsString()
  @IsOptional()
  query?: string;
}

export class ListSenderDomainDto {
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
  @ValidateNested({ each: true })
  @Type(() => FilterDto)
  filter?: FilterDto;
}
