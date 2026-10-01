import { Response } from "@/config/http-api/http-api.d";
import { AssociationType } from "@/constants/tasks";

export interface NoteAssociationOption {
  id: number;
  associationId?: number;
  type: AssociationType;
  name?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface NoteAssociationType {
  trackableId: number;
  trackableType: AssociationType;
}

export interface NoteCreateRequestType {
  note: string;
  associations?: NoteAssociationType[];
  isPinned?: boolean;
  tags?: string[];
  mentions?: number[];
  files?: Array<{
    uuidName: string;
    originalName: string;
    size: number;
    contentType: string;
  }>;
}

export type NoteCreateResponseType = Response<Record<string, unknown>>;

export interface FilterType {
  query?: string;
}

export interface NotesListRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

interface DealAssociation {
  id: number;
  name: string;
}

interface ContactAssociation {
  id: number;
  firstName: string;
  lastName: string;
}

interface ComapanyAssociation {
  id: number;
  name: string;
}

export interface NoteDetailType {
  id: number;
  note?: string;
  isPinned?: boolean;
  tags?: string[];
  mentionUserIds?: number[];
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

export interface NoteUpdateRequestType {
  id: number;
  note?: string;
  isPinned?: boolean;
  tags?: string[];
  mentions?: number[];
  associations?: NoteAssociationType[];
  files?: Array<{
    uuidName: string;
    originalName: string;
    size: number;
    contentType: string;
  }>;
}

export type NoteUpdateResponseType = Response<Record<string, unknown>>;

export interface NoteDetailRequestType {
  id: string | undefined;
}

export interface NoteAssociationAssignRequestType {
  id: number;
  trackableId: number;
  trackableType: AssociationType;
  data: NoteAssociationOption;
}

export type NoteAssociationAssignResponseType = Response<{
  id: number;
}>;

export interface NoteAssociationRemoveRequestType {
  noteId: number;
  associationId: number;
  data: NoteAssociationOption;
}

export type NoteAssociationRemoveResponseType = Response<
  Record<string, unknown>
>;

export interface NoteDeleteRequestType {
  id: number;
}

export type NoteDeleteResponseType = Response<Record<string, unknown>>;
