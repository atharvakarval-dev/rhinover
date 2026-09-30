import { useMutation, useQueryClient } from "@tanstack/react-query";

import { NoteCreateRequestType, NoteCreateResponseType } from "@/services/notes/inotes-service";
import { noteCreateService } from "@/services/notes/notes-service";

export const useNoteCreateApi = (onSuccess: (response: NoteCreateResponseType) => void) => {
  const queryClient = useQueryClient();

  return useMutation<NoteCreateResponseType, Error, NoteCreateRequestType>({
    mutationFn: noteCreateService,
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ['notes-list'] });
      onSuccess(response);
    },
  });
}