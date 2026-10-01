import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useContactNotesApi } from "@/hooks/http-api/contacts/useContactNotesApi";
import { useNoteDeleteApi } from "@/hooks/http-api/notes/useNoteDeleteApi";
import {
  DealNote,
  DealNotesListResponseType,
} from "@/services/deals/ideals-service";

export const useContactNotes = () => {
  const params = useParams<{ id: string }>();
  const queryClient = useQueryClient();
  const [apiParams, setApiParams] = useState({
    id: Number(params.id),
    take: 100,
    skip: PAGINATION_DEFAULT.skip,
  });

  const { data, isLoading } = useContactNotesApi(apiParams);
  const { mutate: deleteNote } = useNoteDeleteApi((params) => {
    queryClient.setQueryData<DealNotesListResponseType>(
      ["contact-notes-list", apiParams],
      (current) =>
        current
          ? {
              ...current,
              notes: current.notes.filter(
                (note: DealNote) => note.id !== params.id,
              ),
            }
          : current,
    );
  });
  const notes = data?.notes ?? [];

  const handleLoadMore = () => {
    setApiParams((prev) => {
      return { ...prev, skip: notes.length };
    });
  };

  const handleDeleteNote = (id: number) => {
    deleteNote({ id });
  };

  return { data, notes, isLoading, handleLoadMore, handleDeleteNote };
};
