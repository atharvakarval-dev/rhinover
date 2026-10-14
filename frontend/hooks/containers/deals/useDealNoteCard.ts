import { useMemo, useState } from "react";

import { AssociationChangeEnum } from "@/constants/associations";
import { FileTrackableType } from "@/constants/file";
import { AssociationType } from "@/constants/tasks";
import { useAssignUploadedFileApi } from "@/hooks/http-api/file/useAssignUploadedFileApi";
import { useRemoveUploadedFileApi } from "@/hooks/http-api/file/useRemoveUploadedFileApi";
import { useNoteAssociationAssign } from "@/hooks/http-api/notes/useNoteAssociationAssign";
import { useNoteAssociationRemove } from "@/hooks/http-api/notes/useNoteAssociationRemove";
import { useNoteUpdateApi } from "@/hooks/http-api/notes/useNoteUpdateApi";
import { DealNote } from "@/services/deals/ideals-service";
import {
  RemoveUploadedFileRequestType,
  UploadedFile,
} from "@/services/file/ifile-service";
import { NoteAssociationOption } from "@/services/notes/inotes-service";

export const useDealNoteCard = (note: DealNote) => {
  const [files, setFiles] = useState(note.files || []);
  const [open, setOpen] = useState(false);
  const [noteEditable, setNoteEditable] = useState(false);
  const [noteText, setNoteText] = useState(note.note);
  const [noteSavedText, setNoteSavedText] = useState(note.note);
  const [associations, setAssociations] = useState(note.associations);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const { mutate: handleNoteUpdate } = useNoteUpdateApi(() => {
    setNoteSavedText(noteText);
    setNoteEditable(false);
  });

  const { mutateAsync: assignUploadedFile } = useAssignUploadedFileApi(
    () => {},
  );
  const { mutate: handleNoteAssociationAssign } = useNoteAssociationAssign(
    (response, { data }) => {
      const record = { ...data, associationId: response.id };
      switch (data.type) {
        case AssociationType.DEAL:
          setAssociations((current) => ({
            ...current,
            deals: [...(current.deals || []), record],
          }));
          break;
        case AssociationType.COMPANY:
          setAssociations((current) => ({
            ...current,
            companies: [...(current.companies || []), record],
          }));
          break;
        case AssociationType.CONTACT:
          setAssociations((current) => ({
            ...current,
            contacts: [...(current.contacts || []), record],
          }));
          break;
        default:
          break;
      }
    },
  );

  const { mutate: handleNoteAssociationRemove } = useNoteAssociationRemove(
    ({ associationId, data }) => {
      switch (data.type) {
        case AssociationType.DEAL:
          setAssociations((current) => ({
            ...current,
            deals: current.deals?.filter(
              (deal) => deal.associationId !== associationId,
            ),
          }));
          break;
        case AssociationType.COMPANY:
          setAssociations((current) => ({
            ...current,
            companies: current.companies?.filter(
              (company) => company.associationId !== associationId,
            ),
          }));
          break;
        case AssociationType.CONTACT:
          setAssociations((current) => ({
            ...current,
            contacts: current.contacts?.filter(
              (contact) => contact.associationId !== associationId,
            ),
          }));
          break;
        default:
          break;
      }
    },
  );

  const { mutate: handleFileRemove } = useRemoveUploadedFileApi(
    (variables: RemoveUploadedFileRequestType) => {
      setFiles((current) => (current || []).filter((file) => file.id !== variables.id));
    },
  );

  const noteAssociations = useMemo<NoteAssociationOption[]>(() => {
    let associationList: NoteAssociationOption[] = [];
    associations.contacts?.forEach((contact) => {
      associationList = [
        ...associationList,
        { ...contact, type: AssociationType.CONTACT },
      ];
    });
    associations.deals?.forEach((deal) => {
      associationList = [
        ...associationList,
        { ...deal, type: AssociationType.DEAL },
      ];
    });
    associations.companies?.forEach((company) => {
      associationList = [
        ...associationList,
        { ...company, type: AssociationType.COMPANY },
      ];
    });
    return associationList;
  }, [associations]);

  const handleUploadedFile = async (uploadedFiles: UploadedFile[]) => {
    setUploadError(null);
    try {
      const fileAssign = uploadedFiles.map((fileObj) => {
        const payload = {
          trackableId: note.id,
          trackableType: FileTrackableType.NOTE,
          file: fileObj,
        };
        return assignUploadedFile(payload);
      });
      const response = await Promise.all(fileAssign);
      setFiles((current) => [...(current || []), ...response]);
    } catch (error) {
      setUploadError(
        error instanceof Error ? error.message : "Unable to upload attachment.",
      );
    }
  };

  const handleAssociationChange = (
    _values: NoteAssociationOption[],
    data?: { action: AssociationChangeEnum; data: NoteAssociationOption },
  ) => {
    if (!data) {
      return;
    }
    if (data.action === AssociationChangeEnum.selected) {
      handleNoteAssociationAssign({
        id: note.id,
        trackableId: data.data.id,
        trackableType: data.data.type,
        data: data.data,
      });
    } else {
      let association = null;
      switch (data.data.type) {
        case AssociationType.COMPANY:
          association = associations.companies?.find(
            (association) => association.id === data.data.id,
          );
          break;
        case AssociationType.CONTACT:
          association = associations.contacts?.find(
            (association) => association.id === data.data.id,
          );
          break;
        case AssociationType.DEAL:
          association = associations.deals?.find(
            (association) => association.id === data.data.id,
          );
          break;
        default:
          break;
      }

      if (association?.associationId) {
        handleNoteAssociationRemove({
          noteId: note.id,
          associationId: association.associationId,
          data: data.data,
        });
      }
    }
  };

  const handleNoteClick = () => {
    setNoteEditable(true);
    setOpen(true);
  };

  const handleNoteOpen = () => {
    if (!noteEditable) {
      setOpen(!open);
    }
  };

  const handleNoteCancel = () => {
    setNoteEditable(false);
    setNoteText(noteSavedText);
  };

  const handleNoteSave = () => {
    handleNoteUpdate({ id: note.id, note: noteText });
  };

  return {
    files,
    handleFileRemove,
    open,
    noteAssociations,
    handleUploadedFile,
    handleAssociationChange,
    noteEditable,
    handleNoteClick,
    handleNoteOpen,
    noteText,
    setNoteText,
    handleNoteCancel,
    handleNoteSave,
    noteSavedText,
    uploadError,
  };
};
