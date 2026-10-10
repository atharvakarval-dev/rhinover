import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  CustomPropertyFieldType,
  CustomPropertyObjectType,
} from '../custom-property.enums';

export class CreateCustomPropertyDto {
  @IsEnum(CustomPropertyObjectType)
  objectType: CustomPropertyObjectType;

  @IsString()
  @MaxLength(80)
  key: string;

  @IsString()
  @MaxLength(120)
  label: string;

  @IsEnum(CustomPropertyFieldType)
  fieldType: CustomPropertyFieldType;

  @IsOptional()
  @IsInt()
  @Min(1)
  groupId?: number;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(100)
  @IsString({ each: true })
  @MaxLength(120, { each: true })
  options?: string[];

  @IsOptional()
  @IsObject()
  validation?: Record<string, unknown>;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsBoolean()
  unique?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
