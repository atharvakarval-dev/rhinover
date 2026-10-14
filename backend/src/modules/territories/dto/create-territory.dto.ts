import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';
import { RoutingStrategy } from '../enums/routing-strategy.enum';

export class CreateTerritoryDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  countries?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  postalCodes?: string[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  industries?: string[];

  @IsOptional()
  @IsInt()
  managerId?: number;

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  memberIds?: number[];

  @IsOptional()
  @IsEnum(RoutingStrategy)
  routingStrategy?: RoutingStrategy;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
