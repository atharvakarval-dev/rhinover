import { useState } from "react";

import { useFormContext, useWatch } from "react-hook-form";

import { FormAssociationSelectPopover } from "@/components/common/association-popover/form-association-select-popover";
import { FormContainer } from "@/components/common/form";
import { FormFileUpload } from "@/components/common/form/input-fields/form-file-upload";
import { FormTextAreaInput } from "@/components/common/form/input-fields/form-text-area-input";
import { ModalCompose } from "@/components/common/modal-compose";
import SearchableSelectPanel, {
  type SelectPanenlOption,
} from "@/components/common/searchable-select-panel";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useNoteCreateForm } from "@/hooks/components/forms/useNoteCreateForm";
import { useUsersSearchApi } from "@/hooks/http-api/users/useUsersSearchApi";
import { NoteDetailType } from "@/services/notes/inotes-service";

export interface NoteFormProps {
  onSuccess?: () => void;
  note?: NoteDetailType;
  children?: React.ReactNode;
}

function NoteMentionsPicker() {
  const { setValue } = useFormContext<{
    mentionUserIds: number[];
  }>();
  const mentionUserIdsValue = useWatch<{ mentionUserIds: number[] }>({
    name: "mentionUserIds",
  });
  const mentionUserIds = Array.isArray(mentionUserIdsValue)
    ? mentionUserIdsValue.filter(
        (id): id is number => typeof id === "number",
      )
    : [];
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const { data, isLoading } = useUsersSearchApi({ query }, open);
  const options: SelectPanenlOption[] = (data?.users ?? []).map((user) => ({
    value: user.id,
    label: `${user.firstName} ${user.lastName}`.trim(),
  }));
  const selected = mentionUserIds.map(
    (id) =>
      options.find((option) => option.value === id) ?? {
        value: id,
        label: `User ${id}`,
      },
  );

  function updateSelected(options: SelectPanenlOption[]) {
    setValue(
      "mentionUserIds",
      options.flatMap((option) =>
        typeof option.value === "number" ? [option.value] : [],
      ),
      { shouldDirty: true, shouldValidate: true },
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline">
          @ Mention people ({selected.length})
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2" align="start">
        <SearchableSelectPanel
          mode="multiple"
          options={options}
          selected={selected}
          isLoading={isLoading}
          placeholder="Search organization users"
          onSearch={setQuery}
          onSelectionChange={(values, selectedOption) => {
            if (!selectedOption) {
              return;
            }
            const alreadySelected = selected.some(
              (option) => option.value === selectedOption.value,
            );
            updateSelected(
              alreadySelected
                ? selected.filter(
                    (option) => option.value !== selectedOption.value,
                  )
                : values,
            );
          }}
          onRemoveTag={(option) =>
            updateSelected(
              selected.filter((item) => item.value !== option.value),
            )
          }
          selectedTagPlaceholder="No mentions selected"
        />
      </PopoverContent>
    </Popover>
  );
}

export const NoteForm = (props: NoteFormProps) => {
  const { form, onSubmit, isPending, open, setOpen, handleClose } =
    useNoteCreateForm(props);

  return (
    <>
      {props.children ? (
        <div onClick={() => setOpen(true)} className="inline-block cursor-pointer">
          {props.children}
        </div>
      ) : (
        <Button onClick={() => setOpen(true)} variant="outline">
          Create Note
        </Button>
      )}
      <ModalCompose
        isOpen={open}
        onClose={handleClose}
        title="Create Note"
        className="px-0"
      >
        <div className="w-150">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <div className="px-3">
                <Button loading={isPending} fullWidth type="submit">
                  Save
                </Button>
              </div>
            }
          >
            <div className="px-3">
              <FormTextAreaInput
                form={form}
                name="note"
                label="Note"
                placeholder="Enter your note"
                rows={5}
                className="h-20"
              />
              <label className="mb-3 flex items-center gap-2 text-sm">
                <input type="checkbox" {...form.register("isPinned")} />
                Pin this note to the record timeline
              </label>
              <label className="mb-3 grid gap-1 text-sm">
                Tags (comma separated)
                <input
                  className="rounded border px-3 py-2"
                  {...form.register("tagsText")}
                />
              </label>
              <NoteMentionsPicker />
              <FormAssociationSelectPopover form={form} />
              <FormFileUpload form={form} defaultFiles={props.note?.files} />
            </div>
          </FormContainer>
        </div>
      </ModalCompose>
    </>
  );
};
