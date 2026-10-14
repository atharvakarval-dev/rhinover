import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
} from 'class-validator';

export class SaveFacebookLeadFormDto {
  @IsString()
  @IsNotEmpty()
  pageId: string;

  @IsString()
  @IsNotEmpty()
  formId: string;

  @IsString()
  @IsNotEmpty()
  formName: string;

  @IsObject()
  @IsOptional()
  fieldMapping?: Record<string, string>;

  @IsInt()
  @IsOptional()
  autoAssignUserId?: number;

  @IsString()
  @IsOptional()
  defaultLeadStatus?: string;

  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}
