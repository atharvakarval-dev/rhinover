import {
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
