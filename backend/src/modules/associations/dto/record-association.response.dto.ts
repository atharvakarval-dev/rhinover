import { Expose } from 'class-transformer';
import { AssociationObjectType } from '../association-object-type.enum';

export class RecordAssociationResponseDto {
  @Expose()
  id: number;

  @Expose()
  organizationId: number;

  @Expose()
  recordType: AssociationObjectType;

  @Expose()
  recordId: number;

  @Expose()
  associatedType: AssociationObjectType;

  @Expose()
  associatedId: number;

  @Expose()
  metadata: Record<string, unknown> | null;

  @Expose()
  createdAt: Date;
}
