import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export class BulkActionDto {
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(100)
  @IsInt({ each: true })
  @Min(1, { each: true })
  ids: number[];

  @IsIn(['assign', 'update', 'tag', 'delete'])
  action: 'assign' | 'update' | 'tag' | 'delete';

  @IsOptional()
  @IsInt()
  @Min(1)
  ownerId?: number;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  field?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  value?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  tag?: string;

  @IsOptional()
  @IsIn(['add', 'remove'])
  tagOperation?: 'add' | 'remove';
}
