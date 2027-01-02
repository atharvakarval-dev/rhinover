import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  FormFieldType,
  FormLogoPlacement,
  FormStatus,
} from '../enums/form.enum';

export class FormFieldInputDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  id?: number;

  @IsEnum(FormFieldType)
  type: FormFieldType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  label: string;

  @IsOptional()
  @IsString()
  @MaxLength(240)
  placeholder?: string | null;

  @IsOptional()
  @IsBoolean()
  required?: boolean;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  options?: string[] | null;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  sequenceNo?: number;
}

export class CreateFormDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsEnum(FormStatus)
  status?: FormStatus;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  brandColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  brandForegroundColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string | null;

  @IsOptional()
  @IsEnum(FormLogoPlacement)
  logoPlacement?: FormLogoPlacement;

  @IsOptional()
  @IsObject()
  logoMeta?: Record<string, any> | null;

  @IsOptional()
  @IsBoolean()
  createLeadOnSubmit?: boolean;

  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => FormFieldInputDto)
  fields: FormFieldInputDto[];
}

export class UpdateFormDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(180)
  title?: string;

  @IsOptional()
  @IsString()
  description?: string | null;

  @IsOptional()
  @IsEnum(FormStatus)
  status?: FormStatus;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  brandColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  brandForegroundColor?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  backgroundColor?: string;

  @IsOptional()
  @IsString()
  logoUrl?: string | null;

  @IsOptional()
  @IsEnum(FormLogoPlacement)
  logoPlacement?: FormLogoPlacement;

  @IsOptional()
  @IsObject()
  logoMeta?: Record<string, any> | null;

  @IsOptional()
  @IsBoolean()
  createLeadOnSubmit?: boolean;

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FormFieldInputDto)
  fields?: FormFieldInputDto[];
}

export class ListFormsQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @IsOptional()
  @IsEnum(FormStatus)
  status?: FormStatus;

  @IsOptional()
  @IsString()
  search?: string;
}

export class SubmitFormDto {
  @IsObject()
  data: Record<string, any>;
}
