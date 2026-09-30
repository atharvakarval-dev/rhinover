import { useMutation } from "@tanstack/react-query";

import { NoteUpdateRequestType, NoteUpdateResponseType } from "@/services/notes/inotes-service";
import { noteUpdateService } from "@/services/notes/notes-service";

export const useNoteUpdateApi = (onSuccess: (response: NoteUpdateResponseType) => void) => {
  return useMutation<NoteUpdateResponseType, Error, NoteUpdateRequestType>({
    mutationFn: noteUpdateService,
    onSuccess: (response) => {
      onSuccess(response);
    },
  });
}