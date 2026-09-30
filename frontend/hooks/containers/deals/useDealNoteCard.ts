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
import { RemoveUploadedFileRequestType, UploadedFile } from "@/services/file/ifile-service";

export const useDealNoteCard = (note: DealNote) => {
  const [files, setFiles] = useState(note.files);
  const [open, setOpen] = useState(false);
  const [noteEditable, setNoteEditable] = useState(false);
  const [noteText, setNoteText] = useState(note.note);
  const [noteSavedText, setNoteSavedText] = useState(note.note);
  const [associations, setAssociations] = useState(note.associations);

  const { mutate: handleNoteUpdate } = useNoteUpdateApi(() => {
    setNoteSavedText(noteText);
    setNoteEditable(false);
  });

  const { mutateAsync: assignUploadedFile } = useAssignUploadedFileApi(() => {});
  const { mutate: handleNoteAssociationAssign } = useNoteAssociationAssign((response, { data }) => {
    const record = { ...data, associationId: response.id };
    switch (data.type) {
      case AssociationType.DEAL:
        setAssociations({
          ...associations,
          deals: [...(associations.deals || []), record]
        });
        break;
      case AssociationType.COMPANY:
        setAssociations({
          ...associations, companies: [...(associations.companies || []), record]
        });
        break;
      case AssociationType.CONTACT:
        setAssociations({
          ...associations, contacts: [...(associations.contacts|| []), record]
        });
        break;
      default:
        break;
    }
  })

  const { mutate: handleNoteAssociationRemove } = useNoteAssociationRemove(({ associationId, data }) => {
    switch (data.type) {
      case AssociationType.DEAL:
        const deals = associations.deals?.filter(
          (deal) => deal.associationId !== associationId
        );
        setAssociations({ ...associations, deals });
        break;
      case AssociationType.COMPANY:
        const companies = associations.companies?.filter(
          (company) => company.associationId !== associationId
        );
        setAssociations({...associations, companies});
        break;
      case AssociationType.CONTACT:
        const contacts = associations.contacts?.filter(
          (contact) => contact.associationId !== associationId
        );
        setAssociations({ ...associations, contacts });
        break;
      default:
        break;
    }
  })

  const { mutate: handleFileRemove } = useRemoveUploadedFileApi((
    variables: RemoveUploadedFileRequestType
  ) => {
    const fileList = files.filter((file) => file.id !== variables.id)
    setFiles(fileList);
  });

  const noteAssociations = useMemo(() => {
    let associationList = []
    associations.contacts?.forEach((contact) => {
      associationList = [...associationList, {...contact, type: AssociationType.CONTACT}];
    })
    associations.deals?.forEach((deal) => {
      associationList = [...associationList, {...deal, type: AssociationType.DEAL}];
    })
    associations.companies?.forEach((company) => {
      associationList = [...associationList, {...company, type: AssociationType.COMPANY}];
    })
    return associationList;
  }, [associations]);

  const handleUploadedFile = async (uploadedFiles: UploadedFile[]) => {
    try {
      const fileAssign = uploadedFiles.map((fileObj) => {
        const payload = {
          trackableId: note.id,
          trackableType: FileTrackableType.NOTE,
          file: fileObj,
        }
        return assignUploadedFile(payload);
      })
      const response = await Promise.all(fileAssign);
      setFiles([...files, ...response])
    } catch (error) {}
  }

  const handleAssociationChange = (_values, data) => {
    if(data.action === AssociationChangeEnum.selected) {
      handleNoteAssociationAssign({
        id: note.id, trackableId: data.data.id, trackableType: data.data.type, data: data.data,
      });
    } else {
      let association = null;
      switch (data.data.type) {
        case AssociationType.COMPANY:
          association = associations.companies?.find(
            (association) => association.id === data.data.id
          );
          break;
        case AssociationType.CONTACT:
          association = associations.contacts?.find(
            (association) => association.id === data.data.id
          );
          break;
        case AssociationType.DEAL:
          association = associations.deals?.find(
            (association) => association.id === data.data.id
          );
          break;
        default:
          break;
      }

      handleNoteAssociationRemove({
        noteId: note.id, associationId: association?.associationId, data: data.data
      });
    }
  }

  const handleNoteClick = () => {
    setNoteEditable(true);
    setOpen(true);
  }

  const handleNoteOpen = () => {
    if(!noteEditable) {
      setOpen(!open);
    }
  }

  const handleNoteCancel = () => {
    setNoteEditable(false);
    setNoteText(noteSavedText);
  }

  const handleNoteSave = () => {
    handleNoteUpdate({ id: note.id, note: noteText });
  }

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
  };
}