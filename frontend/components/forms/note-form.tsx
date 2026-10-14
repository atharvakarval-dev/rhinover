import { useState } from "react";

import { AtSign } from "lucide-react";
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
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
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
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="h-8 text-xs px-2.5 rounded-[6px] border-charcoal-200 bg-pure-white text-spruce-900 hover:bg-charcoal-50 font-medium flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
        >
          <AtSign className="size-3.5 text-spruce-600" />
          <span>Mention people</span>
          {selected.length > 0 && (
            <span className="size-4.5 rounded-full bg-spruce-900 text-pure-white text-[10px] font-semibold flex items-center justify-center">
              {selected.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-80 p-2 z-[200] bg-pure-white border border-charcoal-200 shadow-xl rounded-[8px]"
        align="start"
        sideOffset={6}
      >
        <SearchableSelectPanel
          mode="multiple"
          options={options}
          selected={selected}
          isLoading={isLoading}
          placeholder="Search organization users..."
          onSearch={setQuery}
          cardLayout={false}
          className="border-0 shadow-none p-0"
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
      ) : props.open === undefined ? (
        <Button
          onClick={() => setOpen(true)}
          size="sm"
          variant="outline"
          className="h-8 text-xs px-3 rounded-[6px] border-charcoal-200 bg-pure-white text-spruce-900 hover:bg-charcoal-mist font-[475] shadow-xs cursor-pointer"
        >
          + Add Note
        </Button>
      ) : null}
      <ModalCompose
        isOpen={open}
        onClose={handleClose}
        title="Create Note"
        className="p-4"
      >
        <div className="w-full">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <div className="pt-3.5 border-t border-charcoal-100 mt-4 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClose}
                  className="h-8 text-xs px-3 border-charcoal-200 text-charcoal-700 hover:bg-charcoal-50"
                >
                  Cancel
                </Button>
                <Button
                  loading={isPending}
                  size="sm"
                  type="submit"
                  className="h-8 text-xs px-4 bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium rounded-[6px] shadow-xs cursor-pointer"
                >
                  Save Note
                </Button>
              </div>
            }
          >
            <div className="space-y-3.5">
              <div>
                <FormTextAreaInput
                  form={form}
                  name="note"
                  label="Note Content"
                  placeholder="Capture meeting minutes, key stakeholder insights, or strategy updates..."
                  rows={4}
                  className="text-xs resize-y min-h-[90px] border-charcoal-200 focus:border-spruce-600 rounded-[6px]"
                />
              </div>

              <div className="flex items-center gap-2 pt-0.5">
                <input
                  type="checkbox"
                  id="note-pin-checkbox"
                  className="size-3.5 rounded border-charcoal-300 text-spruce-800 focus:ring-spruce-600"
                  {...form.register("isPinned")}
                />
                <label htmlFor="note-pin-checkbox" className="text-xs text-spruce-700 font-medium cursor-pointer">
                  Pin this note to the top of the record timeline
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-medium text-spruce-700">
                  Tags <span className="text-charcoal-400 font-normal">(optional, comma separated)</span>
                </label>
                <input
                  placeholder="e.g. pricing, negotiation, blocker"
                  className="w-full h-8 rounded-[6px] border border-charcoal-200 bg-white px-2.5 text-xs text-spruce-900 placeholder:text-charcoal-400 focus:border-spruce-600 focus:outline-none"
                  {...form.register("tagsText")}
                />
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <NoteMentionsPicker />
                <FormAssociationSelectPopover form={form} />
              </div>

              <div className="pt-1">
                <FormFileUpload form={form} defaultFiles={props.note?.files} />
              </div>
            </div>
          </FormContainer>
        </div>
      </ModalCompose>
    </>
  );
};
