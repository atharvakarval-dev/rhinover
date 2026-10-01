import { Text } from "@/components/common/text";
import { NoteForm } from "@/components/forms/note-form";
import { Spinner } from "@/components/ui/spinner";
import { useDealNotes } from "@/hooks/containers/deals/useDealNotes";

import { DealNoteCard } from "./deal-note-card";
import { NoData } from "../components/no-data";

const NotesTab = () => {
  const { data, notes, isLoading, handleLoadMore, handleDeleteNote } = useDealNotes();

  return (
    <div>
      <div className="flex justify-end mb-4">
        <div className="mr-2">
          <NoteForm />
        </div>
      </div>
      {!isLoading && notes.length === 0 ? <NoData message="Notes not Available" /> : null}
      {notes.map((note) => (
        <DealNoteCard key={note.id} note={note} onDelete={handleDeleteNote} />
      ))}
      {(data?.total ?? 0) > notes.length && (
        <div onClick={handleLoadMore} className="cursor-pointer mb-3">
          <Text color="primary">Load more</Text>
        </div>
      )}
      {isLoading && <Spinner variant="center" />}
    </div>
  )
}

export default NotesTab;
