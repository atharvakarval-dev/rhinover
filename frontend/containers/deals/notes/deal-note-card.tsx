import React from 'react';

import { ChevronRight, X } from 'lucide-react';

import { AssociationPopover } from '@/components/common/association-popover/association-popover';
import { FileUpload } from '@/components/common/file-upload/file-upload';
import { FileViewer } from '@/components/common/file-viewer/file-viewer';
import { Icon } from '@/components/common/icon';
import { Text } from '@/components/common/text';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { DATE_TIME_FORMAT } from '@/constants/utils';
import { useDealNoteCard } from '@/hooks/containers/deals/useDealNoteCard';
import { cn } from '@/lib/utils';
import { DealNote } from '@/services/deals/ideals-service';
import { formatDateAndTime } from '@/utils/date';

interface DealNoteCardProps {
  note: DealNote;
  onDelete: (id: number) => void;
}

export const DealNoteCard = ({ note, onDelete }: DealNoteCardProps) => {
  const {
    handleFileRemove,
    files,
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

  return (
    <Card className='mb-2'>
      <div className='flex'>
        <Icon
          onClick={handleNoteOpen}
          icon={ChevronRight}
          className={cn("cursor-pointer transition-transform duration-300 ease-in-out", open ? "rotate-90" : "rotate-0")}
        />
        <div className="flex-1 ml-2">
          <div className="flex cursor-pointer" onClick={handleNoteOpen}>
            <div className="flex-1 flex">
              <Text weight="semibold" className='mr-1'>Note</Text>
              <Text weight="light">
                by {note.createdBy?.firstName} {note.createdBy?.lastName}
              </Text>
            </div>
            <div>
              <Text variant="caption">{formatDateAndTime(note.createdAt, DATE_TIME_FORMAT.dateTime12h)}</Text>
            </div>
          </div>
          <div className='mt-2'>
            {noteEditable ? (
              <div>
                <Textarea
                  className="mb-2 h-20"
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                />
                <Button size="sm" className="mr-2" onClick={handleNoteSave}>Save</Button>
                <Button size="sm" variant="outline" onClick={handleNoteCancel}>Cancel</Button>
              </div>
            ) : (
              <div
                onClick={handleNoteClick}
                className={cn("p-1 cursor-pointer", open && "hover:bg-primary/10")}
              >
                <Text weight="light">
                  {noteSavedText}
                </Text>
              </div>
            )}
          </div>
          {open && (
            <div className='mt-1 pt-1 animate-in fade-in slide-in-from-top-2 duration-300'>
              {files?.length > 0 && (
                <div className='flex flex-wrap mt-1 mb-1 items-center mr-1'>
                  {files.map((file) => (
                    <FileViewer onRemove={() => { handleFileRemove({ id: file.id }) }} className='mr-1' key={file.id} file={file} />
                  ))}
                </div>
              )}
              <div className='flex justify-between items-center'>
                <div className="flex items-center">
                  <div className='mr-2 border-r-1 pr-2'>
                    <FileUpload onChange={handleUploadedFile} />
                  </div>
                  <AssociationPopover
                    onChange={handleAssociationChange}
                    selected={noteAssociations}
                  />
                </div>
                <div className='ml-2 flex items-center'>
                  <div onClick={() => onDelete(note.id)} className="flex items-center ml-2 cursor-pointer">
                    <Icon icon={X} color="danger" className='mr-1' />
                    <Text color="danger" weight="light">Remove</Text>
                  </div>
                </div>
              </div>
              {uploadError && <Text color="danger" variant="caption">{uploadError}</Text>}
            </div>
          )}
        </div>
      </div>
    </Card>
  )
}
