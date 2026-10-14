import { useCallback, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import z from "zod";

import { NoteFormProps } from "@/components/forms/note-form";
import { AssociationType } from "@/constants/tasks";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { useNoteCreateApi } from "@/hooks/http-api/notes/useNoteCreateApi";
import { useNoteUpdateApi } from "@/hooks/http-api/notes/useNoteUpdateApi";

const noteCreateSchema = z.object({
  note: z.string().min(1, "Note is required"),
  associations: z
    .array(
      z.object({
        id: z.number(),
        type: z.enum(AssociationType),
        name: z.string().optional(),
        firstName: z.string().optional(),
        lastName: z.string().optional(),
      }),
    )
    .min(1, "Minimum 1 association is required"),
  uploadedFiles: z.array(
    z.object({
      uuidName: z.string(),
      originalName: z.string(),
      size: z.number(),
      contentType: z.string(),
    }),
  ),
  isPinned: z.boolean(),
  tagsText: z.string(),
  mentionUserIds: z.array(z.number().int().positive()),
});

const defaultValues = {
  note: "",
  associations: [],
  uploadedFiles: [],
  isPinned: false,
  tagsText: "",
  mentionUserIds: [],
};

export const useNoteCreateForm = (props: NoteFormProps) => {
  const [internalOpen, setInternalOpen] = useState(false);
  const { onSuccess, note, open: controlledOpen, onOpenChange } = props;
  const open = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setOpen = useCallback(
    (val: boolean) => {
      if (onOpenChange) {
        onOpenChange(val);
      } else {
        setInternalOpen(val);
      }
    },
    [onOpenChange],
  );

  const params = useParams<{ id: string }>();

  const { data: dealDetail } = useFetchDealDetailApi(Number(params.id));

  const form = useForm<z.infer<typeof noteCreateSchema>>({
    resolver: zodResolver(noteCreateSchema),
    defaultValues,
  });

  const handleClose = useCallback(() => {
    onSuccess?.();
    setOpen(false);
    form.reset(defaultValues);
  }, [form, onSuccess, setOpen]);

  const { mutate: handleNoteCreate, isPending } = useNoteCreateApi(handleClose);
  const { mutate: handleNoteUpdate } = useNoteUpdateApi(handleClose);

  useEffect(() => {
    if (note) {
      const associations: z.infer<typeof noteCreateSchema>["associations"] = [];
      if (note.associations?.deals) {
        note.associations.deals.forEach((deal) => {
          associations.push({
            id: deal.id,
            name: deal.name,
            type: AssociationType.DEAL,
          });
        });
      }
      if (note.associations?.contacts) {
        note.associations.contacts.forEach((contact) => {
          associations.push({
            id: contact.id,
            firstName: contact.firstName,
            lastName: contact.lastName,
            type: AssociationType.CONTACT,
          });
        });
      }
      if (note.associations?.companies) {
        note.associations.companies.forEach((company) => {
          associations.push({
            id: company.id,
            name: company.name,
            type: AssociationType.COMPANY,
          });
        });
      }
      form.setValue("note", note.note || "");
      form.setValue("associations", associations);
      form.setValue("isPinned", note.isPinned ?? false);
      form.setValue("tagsText", note.tags?.join(", ") ?? "");
      form.setValue("mentionUserIds", note.mentionUserIds ?? []);
    }
  }, [note, form]);

  useEffect(() => {
    if (!note && open && dealDetail?.id) {
      form.setValue("associations", [
        {
          id: dealDetail.id,
          name: dealDetail.name,
          type: AssociationType.DEAL,
        },
      ]);
    }
  }, [dealDetail, form, note, open]);

  const onSubmit = (values: z.infer<typeof noteCreateSchema>) => {
    const associations = values.associations.map((association) => ({
      trackableId: association.id,
      trackableType: association.type,
    }));

    const payload = {
      associations,
      note: values.note,
      isPinned: values.isPinned,
      tags: values.tagsText
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      mentions: values.mentionUserIds,
      ...(values.uploadedFiles.length > 0 && { files: values.uploadedFiles }),
    };

    if (note) {
      handleNoteUpdate({ ...payload, id: note.id });
    } else {
      handleNoteCreate(payload);
    }

    // if(props.id) {
    //   handleTaskUpdate({id: props.id, ...payload})
    // } else {
    //   handleNoteCreate(payload);
    // }
  };

  return {
    onSubmit,
    open: open || Boolean(props.note),
    setOpen,
    form,
    isPending,
    params,
    dealDetail,
    handleClose,
  };
};
