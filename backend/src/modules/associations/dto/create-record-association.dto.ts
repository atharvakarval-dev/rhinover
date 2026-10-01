import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsObject, IsOptional, Min } from 'class-validator';
import { AssociationObjectType } from '../association-object-type.enum';

export class CreateRecordAssociationDto {
  @IsEnum(AssociationObjectType)
  recordType: AssociationObjectType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  recordId: number;

  @IsEnum(AssociationObjectType)
  associatedType: AssociationObjectType;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  associatedId: number;

  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
