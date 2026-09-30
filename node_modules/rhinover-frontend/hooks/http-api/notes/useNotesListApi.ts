import { useQuery } from "@tanstack/react-query";

import { NotesListRequestType, NotesListResponseType } from "@/services/notes/inotes-service";
import { notesListService } from "@/services/notes/notes-service";

export const useNotesListApi = (parameter: NotesListRequestType) => {
  return useQuery<NotesListResponseType, Error>({
    queryKey: ['notes-list', parameter],
    queryFn: () => notesListService(parameter),
  });
};
