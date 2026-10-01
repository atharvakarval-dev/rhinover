import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";

import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useDealNotesApi } from "@/hooks/http-api/deals/useDealNotesApi";
import { useNoteDeleteApi } from "@/hooks/http-api/notes/useNoteDeleteApi";
import { DealNotesListResponseType } from "@/services/deals/ideals-service";

export const useDealNotes = () => {
  const params: any = useParams();
  const [apiParams, setApiParams] = useState({
    id: params.id,
    take: 100,
    skip: PAGINATION_DEFAULT.skip,
  });
  const queryClient = useQueryClient();

  const { data, isLoading } = useDealNotesApi(apiParams);
  const { mutate: deleteNote } = useNoteDeleteApi((params) => {
    queryClient.setQueryData(
      ["notes-list", apiParams],
      (current: DealNotesListResponseType | undefined) =>
        current
          ? {
              ...current,
              notes: current.notes.filter((note) => note.id !== params.id),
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
