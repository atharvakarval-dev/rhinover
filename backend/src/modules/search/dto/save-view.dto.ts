import {
  IsBoolean,
  IsIn,
  IsObject,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

export class SaveViewDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsIn(['contact', 'company', 'deal'])
  objectType: string;

  @IsObject()
  filters: Record<string, unknown>;

  @IsOptional()
  columns?: string[];

  @IsOptional()
  sort?: Array<{ field: string; direction: 'ASC' | 'DESC' }>;

  @IsOptional()
  @IsIn(['private', 'shared'])
  visibility?: 'private' | 'shared';

  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}
