import { Text } from "@/components/common/text";
import { NoteForm } from "@/components/forms/note-form";
import { Spinner } from "@/components/ui/spinner";
import { useDealNotes } from "@/hooks/containers/deals/useDealNotes";

import { DealNoteCard } from "./deal-note-card";
import { NoData } from "../components/no-data";

const NotesTab = () => {
  const { data, notes, isLoading, handleLoadMore, handleDeleteNote } = useDealNotes();

  return (
    <div className="space-y-3">
      {notes.length > 0 && (
        <div className="flex items-center justify-between pb-1">
          <span className="text-xs font-semibold text-spruce-900">
            {notes.length} {notes.length === 1 ? 'Note' : 'Notes'}
          </span>
          <NoteForm />
        </div>
      )}

      {!isLoading && notes.length === 0 ? (
        <NoData
          message="No notes recorded yet"
          description="Capture key insights, meeting takeaways, and internal updates directly on this deal record."
          action={
            <NoteForm>
              <button
                type="button"
                className="mt-2 inline-flex items-center gap-1.5 px-3.5 h-8 rounded-[6px] bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-medium shadow-xs transition-colors cursor-pointer"
              >
                + Create Note
              </button>
            </NoteForm>
          }
        />
      ) : null}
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
