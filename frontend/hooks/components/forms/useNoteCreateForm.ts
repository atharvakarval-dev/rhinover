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
  mentionsText: z
    .string()
    .refine(
      (value) =>
        value.trim() === "" ||
        value
          .split(",")
          .every(
            (part) =>
              Number.isInteger(Number(part.trim())) && Number(part.trim()) > 0,
          ),
      "Mentioned user IDs must be positive numbers separated by commas.",
    ),
});

const defaultValues = {
  note: "",
  associations: [],
  uploadedFiles: [],
  isPinned: false,
  tagsText: "",
  mentionsText: "",
};

export const useNoteCreateForm = (props: NoteFormProps) => {
  const [open, setOpen] = useState(false);
  const params: any = useParams();

  const { data: dealDetail } = useFetchDealDetailApi(params.id);

  const form = useForm<z.infer<typeof noteCreateSchema>>({
    resolver: zodResolver(noteCreateSchema),
    defaultValues,
  });

  const handleClose = useCallback(() => {
    props.onSuccess?.();
    setOpen(false);
    form.reset(defaultValues);
  }, [form, props.onSuccess]);

  const { mutate: handleNoteCreate, isPending } = useNoteCreateApi(handleClose);
  const { mutate: handleNoteUpdate, isPending: isUpdating } =
    useNoteUpdateApi(handleClose);

  useEffect(() => {
    if (props.note) {
      const associations: z.infer<typeof noteCreateSchema>["associations"] = [];
      if (props.note?.associations?.deals) {
        props.note?.associations?.deals.forEach((deal) => {
          associations.push({
            id: deal.id,
            name: deal.name,
            type: AssociationType.DEAL,
          });
        });
      }
      if (props.note?.associations?.contacts) {
        props.note?.associations?.contacts.forEach((contact) => {
          associations.push({
            id: contact.id,
            firstName: contact.firstName,
            lastName: contact.lastName,
            type: AssociationType.CONTACT,
          });
        });
      }
      if (props.note?.associations?.companies) {
        props.note?.associations?.companies.forEach((company) => {
          associations.push({
            id: company.id,
            name: company.name,
            type: AssociationType.COMPANY,
          });
        });
      }
      form.setValue("note", props.note?.note || "");
      form.setValue("associations", associations);
      form.setValue("isPinned", props.note.isPinned ?? false);
      form.setValue("tagsText", props.note.tags?.join(", ") ?? "");
      form.setValue(
        "mentionsText",
        props.note.mentionUserIds?.join(", ") ?? "",
      );
    }
  }, [props.note, form]);

  useEffect(() => {
    if (!props.note && open && dealDetail?.id) {
      form.setValue("associations", [
        {
          id: dealDetail.id,
          name: dealDetail.name,
          type: AssociationType.DEAL,
        },
      ]);
    }
  }, [dealDetail, form, props.note, open]);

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
      mentions: values.mentionsText.trim()
        ? values.mentionsText.split(",").map((id) => Number(id.trim()))
        : [],
      ...(values.uploadedFiles.length > 0 && { files: values.uploadedFiles }),
    };

    if (props.note) {
      handleNoteUpdate({ ...payload, id: props.note.id });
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
