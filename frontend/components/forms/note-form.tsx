import { FormAssociationSelectPopover } from "@/components/common/association-popover/form-association-select-popover";
import { FormContainer } from "@/components/common/form";
import { FormFileUpload } from "@/components/common/form/input-fields/form-file-upload";
import { FormTextAreaInput } from "@/components/common/form/input-fields/form-text-area-input";
import { ModalCompose } from "@/components/common/modal-compose";
import { Button } from "@/components/ui/button";
import { useNoteCreateForm } from "@/hooks/components/forms/useNoteCreateForm";
import { NoteDetailType } from "@/services/notes/inotes-service";

export interface NoteFormProps {
  onSuccess?: () => void;
  note?: NoteDetailType;
}

export const NoteForm = (props: NoteFormProps) => {
  const { form, onSubmit, isPending, open, setOpen, handleClose } =
    useNoteCreateForm(props);
  // console.log("===1111=1==", form.formState.errors);

  return (
    <>
      <Button onClick={() => setOpen(true)} variant="outline">
        Create Note
      </Button>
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
              <label className="mb-3 grid gap-1 text-sm">
                Mention user IDs (comma separated)
                <input
                  className="rounded border px-3 py-2"
                  {...form.register("mentionsText")}
                />
              </label>
              <FormAssociationSelectPopover form={form} />
              <FormFileUpload form={form} defaultFiles={props.note?.files} />
            </div>
          </FormContainer>
        </div>
      </ModalCompose>
    </>
  );
};
