import { useMutation } from "@tanstack/react-query";

import { NoteDeleteRequestType, NoteDeleteResponseType } from "@/services/notes/inotes-service";
import { noteDeleteService } from "@/services/notes/notes-service";

export const useNoteDeleteApi = (onSuccess: (params: NoteDeleteRequestType) => void) => {
  return useMutation<NoteDeleteResponseType, Error, NoteDeleteRequestType>({
      mutationFn: noteDeleteService,
      onSuccess: (_response, variables) => {
        onSuccess(variables);
      },
    });
}