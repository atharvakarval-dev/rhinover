import { useEffect, useState } from 'react';

import { useParams } from 'next/navigation';

import { PAGINATION_DEFAULT } from '@/constants/data-table';
import { useContactNotesApi } from "@/hooks/http-api/contacts/useContactNotesApi";
import { useNoteDeleteApi } from '@/hooks/http-api/notes/useNoteDeleteApi';

export const useContactNotes = () => {
  const params: any = useParams();
  const [apiParams, setApiParams] = useState({
    id: params.id, take: 100, skip: PAGINATION_DEFAULT.skip
  })
  const [notes, setNotes] = useState([]);

  const { data, isLoading } = useContactNotesApi(apiParams);
  const { mutate: deleteNote } = useNoteDeleteApi((params) => {
    const noteList = notes.filter((note) => note.id !== params.id);
    setNotes(noteList);
  });

  useEffect(() => {
    if(data?.notes) {
      setNotes(data.notes);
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
