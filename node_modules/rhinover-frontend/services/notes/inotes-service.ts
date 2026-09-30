import { Response } from '@/config/http-api/http-api.d';
import { AssociationType } from '@/constants/tasks';

interface NoteAssociationType {
    trackableId: number;
    trackableType: AssociationType;
}

export interface NoteCreateRequestType {
  note: string;
  associations?: NoteAssociationType[];
  files?: Array<{
    uuidName: string;
    originalName: string;
    size: number;
    contentType: string;
  }>
}

export type NoteCreateResponseType = Response<{}>;

export type FilterType = {
  query?: string;
}

export type NotesListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

type DealAssociation = {
  id: number;
  name: string;
}

type ContactAssociation = {
  id: number;
  firstName: string;
  lastName: string;
}

type ComapanyAssociation = {
  id: number;
  name: string;
}

export type NoteDetailType = {
  id: number;
  note?: string;
  associations: {
    deals?: DealAssociation[];
    contacts?: ContactAssociation[];
    companies?: ComapanyAssociation[];
  };
  files?: Array<{
    uuidName: string;
    originalName: string;
    size: number;
    contentType: string;
  }>;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export type NotesListResponseType = Response<{
  notes: NoteDetailType[];
  total: number;
}>;

export type NoteUpdateRequestType = {
  id: number;
  note?: string;
  associations?: NoteAssociationType[];
  files?: Array<{
    uuidName: string;
    originalName: string;
    size: number;
    contentType: string;
  }>
}

export type NoteUpdateResponseType = Response<{}>;

export type NoteDetailRequestType = {
  id: string | undefined;
}

export type NoteAssociationAssignRequestType = {
  id: number;
  trackableId: number;
  trackableType: AssociationType;
}

export type NoteAssociationAssignResponseType = Response<{
  id: number;
}>;

export type NoteAssociationRemoveRequestType = {
  noteId: number;
  associationId: number;
}

export type NoteAssociationRemoveResponseType = Response<{}>;

export type NoteDeleteRequestType = {
  id: number;
};

export type NoteDeleteResponseType = Response<{}>;
