export type AssociationObjectType = 'contact' | 'company' | 'deal';

export interface CreateRecordAssociationRequestType {
  recordType: AssociationObjectType;
  recordId: number;
  associatedType: AssociationObjectType;
  associatedId: number;
  metadata?: Record<string, unknown> | null;
}

export interface RecordAssociationType {
  id: number;
  organizationId: number;
  recordType: AssociationObjectType;
  recordId: number;
  associatedType: AssociationObjectType;
  associatedId: number;
  createdAt: string;
}

export type CreateRecordAssociationResponseType = RecordAssociationType;
export type ListRecordAssociationsResponseType = RecordAssociationType[];
export interface RemoveRecordAssociationResponseType { id: number }
