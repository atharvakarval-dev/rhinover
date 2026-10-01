import {
  IsString,
  IsArray,
  ValidateNested,
  IsOptional,
  IsNotEmpty,
  IsEnum,
  IsPositive,
  IsInt,
  IsBoolean,
  ArrayMaxSize,
  MaxLength,
} from 'class-validator';
import { Type } from 'class-transformer';
import { TrackableType } from '../enums/trackable-type.enum';
import { BaseFileDto } from 'src/modules/files/dto/base-file.dto';

export class NoteAssociationDto {
  @IsInt()
  @IsPositive()
  trackableId: number;

  @IsEnum(TrackableType)
  @IsNotEmpty()
  trackableType: TrackableType;
}

export class BaseNoteDto {
  @IsString()
  @IsNotEmpty()
  note: string;

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(48, { each: true })
  tags?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(25)
  @IsInt({ each: true })
  @IsPositive({ each: true })
  mentions?: number[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => NoteAssociationDto)
  associations?: NoteAssociationDto[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BaseFileDto)
  files?: BaseFileDto[];
}
