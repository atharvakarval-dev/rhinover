import React from "react";
import { ChevronRight, X, FileText, Paperclip, Trash2 } from "lucide-react";

import { AssociationPopover } from "@/components/common/association-popover/association-popover";
import { FileUpload } from "@/components/common/file-upload/file-upload";
import { FileViewer } from "@/components/common/file-viewer/file-viewer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { DATE_TIME_FORMAT } from "@/constants/utils";
import { useDealNoteCard } from "@/hooks/containers/deals/useDealNoteCard";
import { cn } from "@/lib/utils";
import { DealNote } from "@/services/deals/ideals-service";
import { formatDateAndTime } from "@/utils/date";

interface DealNoteCardProps {
  note: DealNote;
  onDelete: (id: number) => void;
}

export const DealNoteCard = ({ note, onDelete }: DealNoteCardProps) => {
  const {
    handleFileRemove,
    files = [],
    open,
    noteAssociations,
    handleUploadedFile,
    noteEditable,
    handleNoteClick,
    handleNoteOpen,
    noteText,
    setNoteText,
    handleNoteCancel,
    handleNoteSave,
    noteSavedText,
    handleAssociationChange,
    uploadError,
  } = useDealNoteCard(note);

  const fileCount = files?.length ?? 0;

  return (
    <div className="mb-2.5 rounded-[10px] border border-charcoal-200 bg-pure-white p-3.5 shadow-2xs hover:border-charcoal-300 transition-all">
      <div className="flex items-start gap-2.5">
        <button
          type="button"
          onClick={handleNoteOpen}
          className="mt-0.5 size-5 rounded-[4px] text-charcoal-400 hover:text-spruce-900 hover:bg-charcoal-100 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          aria-label={open ? "Collapse note" : "Expand note"}
        >
          <ChevronRight
            className={cn(
              "size-4 transition-transform duration-200 ease-in-out",
              open ? "rotate-90 text-spruce-800" : "rotate-0 text-charcoal-400"
            )}
          />
        </button>

        <div className="flex-1 min-w-0">
          <div
            className="flex items-center justify-between cursor-pointer select-none"
            onClick={handleNoteOpen}
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-semibold bg-spruce-50 text-spruce-800 border border-spruce-100">
                <FileText className="size-3" />
                Note
              </span>
              <span className="text-xs text-charcoal-600 truncate">
                by{" "}
                <strong className="font-semibold text-spruce-950">
                  {note.createdBy?.firstName} {note.createdBy?.lastName}
                </strong>
              </span>
              {fileCount > 0 && !open && (
                <span className="inline-flex items-center gap-1 text-[11px] text-charcoal-500 font-medium ml-1">
                  <Paperclip className="size-3 text-charcoal-400" />
                  {fileCount}
                </span>
              )}
            </div>
            <span className="text-[11px] text-charcoal-400 shrink-0 ml-2">
              {formatDateAndTime(note.createdAt, DATE_TIME_FORMAT.dateTime12h)}
            </span>
          </div>

          <div className="mt-2.5">
            {noteEditable ? (
              <div className="space-y-2">
                <Textarea
                  className="w-full text-xs min-h-[80px] rounded-[6px] border-charcoal-200 focus:border-spruce-600"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    className="h-7 text-xs px-3 bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[5px]"
                    onClick={handleNoteSave}
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-7 text-xs px-3 border-charcoal-200 rounded-[5px]"
                    onClick={handleNoteCancel}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div
                onClick={handleNoteClick}
                className={cn(
                  "text-xs text-spruce-900 leading-relaxed font-normal whitespace-pre-wrap cursor-pointer rounded-[6px] p-1.5 -ml-1.5 transition-colors",
                  open && "hover:bg-charcoal-50"
                )}
              >
                {noteSavedText}
              </div>
            )}
          </div>

          {open && (
            <div className="mt-2.5 pt-2.5 border-t border-charcoal-100 space-y-2.5 animate-in fade-in-0 duration-150">
              {fileCount > 0 && (
                <div className="flex flex-wrap gap-1.5 items-center">
                  {files.map((file) => (
                    <FileViewer
                      key={file.id}
                      file={file}
                      onRemove={() => handleFileRemove({ id: file.id })}
                    />
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between gap-2 pt-1">
                <div className="flex items-center gap-3">
                  <FileUpload onChange={handleUploadedFile} />
                  <div className="h-3.5 w-px bg-charcoal-200" />
                  <AssociationPopover
                    onChange={handleAssociationChange}
                    selected={noteAssociations}
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onDelete(note.id)}
                  className="flex items-center gap-1 text-[11px] text-charcoal-400 hover:text-red-600 hover:bg-red-50/60 px-2 py-1 rounded transition-colors cursor-pointer"
                  title="Delete note"
                >
                  <Trash2 className="size-3.5" />
                  <span>Remove</span>
                </button>
              </div>

              {uploadError && (
                <p className="text-[11px] text-destructive font-medium">{uploadError}</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DealNoteCard;
