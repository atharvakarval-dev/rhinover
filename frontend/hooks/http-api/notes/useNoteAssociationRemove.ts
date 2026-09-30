import { useMutation } from "@tanstack/react-query";

import { NoteAssociationRemoveRequestType, NoteAssociationRemoveResponseType } from "@/services/notes/inotes-service";
import { noteAssociationRemoveService } from "@/services/notes/notes-service";

export const useNoteAssociationRemove = (
  onSuccess: (params: NoteAssociationRemoveRequestType) => void
) => {
  return useMutation<NoteAssociationRemoveResponseType, Error, NoteAssociationRemoveRequestType>({
    mutationFn: noteAssociationRemoveService,
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}