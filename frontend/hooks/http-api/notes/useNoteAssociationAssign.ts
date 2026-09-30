import { useMutation } from "@tanstack/react-query";

import { NoteAssociationAssignRequestType, NoteAssociationAssignResponseType } from "@/services/notes/inotes-service";
import { noteAssociationAssignService } from "@/services/notes/notes-service";

export const useNoteAssociationAssign = (
  onSuccess: (
    response: NoteAssociationAssignResponseType, params: NoteAssociationAssignRequestType
  ) => void
) => {
  return useMutation<NoteAssociationAssignResponseType, Error, NoteAssociationAssignRequestType>({
    mutationFn: noteAssociationAssignService,
    onSuccess: (response, variables) => {
      onSuccess(response, variables);
    },
  });
}