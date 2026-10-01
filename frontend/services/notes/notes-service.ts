import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import { NoteAssociationAssignRequestType, NoteAssociationAssignResponseType, NoteAssociationRemoveRequestType, NoteAssociationRemoveResponseType, NoteCreateRequestType, NoteCreateResponseType, NoteDeleteRequestType, NoteDeleteResponseType, NoteDetailType, NotesListRequestType, NotesListResponseType, NoteUpdateRequestType, NoteUpdateResponseType } from './inotes-service';

export const noteCreateService = (
  body: NoteCreateRequestType
): Promise<NoteCreateResponseType> =>
  handleRequest<NoteCreateResponseType, NoteCreateRequestType>(
    'post',
    apiEndpoints.notes,
    body,
  );

export const notesListService = (parameter: NotesListRequestType): Promise<NotesListResponseType> =>
  handleRequest('get', apiEndpoints.notes, parameter);

export const fetchNoteDetailService = (id: number): Promise<NoteDetailType> =>
  handleRequest('get', `${apiEndpoints.notes}/${id}`);

export const noteUpdateService = (
  { id, ...parameter }: NoteUpdateRequestType
): Promise<NoteUpdateResponseType> =>
  handleRequest('patch', `${apiEndpoints.notes}/${id}`, parameter);

export const noteAssociationAssignService = (
  { id, trackableId, trackableType }: NoteAssociationAssignRequestType
): Promise<NoteAssociationAssignResponseType> =>
  handleRequest<NoteAssociationAssignResponseType, Pick<NoteAssociationAssignRequestType, 'trackableId' | 'trackableType'>>(
    'post',
    `${apiEndpoints.notes}/${id}/associations`,
    { trackableId,  trackableType },
  );

export const noteAssociationRemoveService = (
  body: NoteAssociationRemoveRequestType
): Promise<NoteAssociationRemoveResponseType> =>
  handleRequest(
    'delete',
    `${apiEndpoints.notes}/${body.noteId}/associations/${body.associationId}`,
  );

export const noteDeleteService = ({id}: NoteDeleteRequestType): Promise<NoteDeleteResponseType> => handleRequest('delete', `${apiEndpoints.notes}/${id}`);
