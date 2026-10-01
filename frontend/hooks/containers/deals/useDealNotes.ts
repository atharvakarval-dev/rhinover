import { useEffect, useState } from 'react';

import { useParams } from 'next/navigation';
// import { uniqBy } from "lodash";

import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useDealNotesApi } from "@/hooks/http-api/deals/useDealNotesApi";
import { useNoteDeleteApi } from '@/hooks/http-api/notes/useNoteDeleteApi';
import { DealNote } from '@/services/deals/ideals-service';

export const useDealNotes = () => {
  const params: any = useParams();
  const [apiParams, setApiParams] = useState({
    id: params.id, take: 100, skip: PAGINATION_DEFAULT.skip
  })
  const [notes, setNotes] = useState<DealNote[]>([]);

  const { data, isLoading } = useDealNotesApi(apiParams);
  const { mutate: deleteNote } = useNoteDeleteApi((params) => {
    const noteList = notes.filter((note) => note.id !== params.id);
    setNotes(noteList);
  });

  useEffect(() => {
    if(data?.notes) {
      setNotes(data.notes);
      // setNotes((prev) => {
      //   if(isLoading) {
      //     return data.notes;
      //   } else {
      //     const list = uniqBy([...prev, ...data.notes], "id");
      //     return list;
      //   }
      // });
    }
  }, [data, isLoading])

  const handleLoadMore = () => {
    setApiParams((prev) => {
      return { ...prev, skip: notes.length };
    });
  }

  const handleDeleteNote = (id: number) => {
    deleteNote({ id });
  }

  return { data, notes, isLoading, handleLoadMore, handleDeleteNote };
}
