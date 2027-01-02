import React from "react";
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  GitBranch,
  Plus,
  Trash2,
  X,
} from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { usePipelineCreateForm } from "@/hooks/components/forms/usePipelineCreateForm";

interface IProps {
  hideTrigger?: boolean;
}

export const PipelineCreateForm = (props: IProps) => {
  const {
    form,
    onSubmit,
    onInvalid,
    submitError,
    open,
    setOpen,
    isPending,
    fields,
    append,
    remove,
    moveUp,
    moveDown,
    handleClose,
  } = usePipelineCreateForm();

  const stagesLevelError =
    (form.formState.errors.stages as { root?: { message?: string }; message?: string } | undefined)
      ?.root?.message ||
    (form.formState.errors.stages as { message?: string } | undefined)?.message;

  return (
    <Drawer open={open} onClose={handleClose} direction="right">
      {!props.hideTrigger && (
        <Button
          onClick={() => setOpen(true)}
          className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[6px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-3.5" />
          Add Pipeline
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-200 max-w-lg w-full">
        <DrawerTitle hidden />
        {/* Refined Executive Drawer Header */}
        <div className="bg-pure-white px-6 py-4 flex items-center justify-between border-b border-charcoal-200">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider uppercase text-spruce-600">
              <GitBranch className="size-3 text-spruce-700" />
              Pipeline Blueprint
            </div>
            <h2 className="text-base font-semibold text-spruce-950 tracking-tight">
              Create Sales Pipeline
            </h2>
          </div>
          <button
            type="button"
            className="size-7 rounded-[6px] border border-charcoal-200 bg-pure-white text-charcoal-500 hover:text-spruce-900 hover:bg-charcoal-100 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
            onClick={handleClose}
            aria-label="Close"
          >
            <X className="size-3.5 stroke-[2.2]" />
          </button>
        </div>

        <div className="p-6 h-full overflow-y-auto space-y-4">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit, onInvalid)}
            footer={
              <div className="pt-4 border-t border-charcoal-100 mt-6 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClose}
                  className="rounded-[6px] border-charcoal-200 text-xs h-9 px-4 font-normal hover:bg-charcoal-50"
                >
                  Cancel
                </Button>
                <Button
                  loading={isPending}
                  type="submit"
                  className="rounded-[6px] bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium shadow-xs text-xs h-9 px-5 cursor-pointer"
                >
                  Create Pipeline Blueprint
                </Button>
              </div>
            }
          >
            {submitError && (
              <div
                role="alert"
                className="mb-4 flex items-start gap-2 rounded-[6px] border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs text-rose-800"
              >
                <AlertCircle className="size-4 shrink-0 text-rose-600 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <FormTextInput
              form={form}
              name="name"
              label="Pipeline Name"
              placeholder="e.g. Enterprise Mid-Market Funnel"
              required
            />

            <div className="pt-4 space-y-2">
              <div className="flex items-center justify-between pb-1">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-spruce-700">
                  Funnel Stages &amp; Win Probabilities
                </span>
                <button
                  type="button"
                  onClick={() =>
                    append({ value: "", probability: "0", maxDwellHours: "" })
                  }
                  className="inline-flex items-center gap-1 text-xs text-spruce-800 font-medium hover:text-spruce-950 cursor-pointer"
                >
                  <Plus className="size-3 text-spruce-700" />
                  Add Stage
                </button>
              </div>

              {stagesLevelError && (
                <p role="alert" className="text-xs text-destructive">
                  {stagesLevelError}
                </p>
              )}

              <div className="space-y-2">
                {fields.map((field, index) => (
                  <div
                    key={field.id}
                    className="flex items-start gap-1.5 rounded-[6px] border border-charcoal-200 bg-white hover:border-spruce-300 p-2 transition-all shadow-2xs"
                  >
                    <div className="flex flex-col gap-0.5 pt-1">
                      <button
                        type="button"
                        onClick={() => moveUp(index)}
                        disabled={index === 0}
                        className="p-0.5 text-charcoal-400 hover:text-spruce-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        title="Move stage up"
                        aria-label={`Move stage ${index + 1} up`}
                      >
                        <ArrowUp className="size-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveDown(index)}
                        disabled={index === fields.length - 1}
                        className="p-0.5 text-charcoal-400 hover:text-spruce-900 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                        title="Move stage down"
                        aria-label={`Move stage ${index + 1} down`}
                      >
                        <ArrowDown className="size-3" />
                      </button>
                    </div>

                    <div className="flex flex-1 items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <FormTextInput
                          form={form}
                          name={`stages.${index}.value`}
                          label=""
                          placeholder={`Stage ${index + 1} Name`}
                          required
                        />
                      </div>
                      <div className="w-20">
                        <FormTextInput
                          form={form}
                          name={`stages.${index}.probability`}
                          type="number"
                          min={0}
                          max={100}
                          label=""
                          placeholder="0-100%"
                          required
                        />
                      </div>
                      <div className="w-20">
                        <FormTextInput
                          form={form}
                          name={`stages.${index}.maxDwellHours`}
                          type="number"
                          min={0}
                          label=""
                          placeholder="SLA (hrs)"
                        />
                      </div>
                    </div>

                    {fields.length > 2 && (
                      <button
                        type="button"
                        onClick={() => remove(index)}
                        className="p-1.5 mt-1 text-charcoal-400 hover:text-red-600 transition-colors cursor-pointer"
                        title="Remove Stage"
                        aria-label={`Remove stage ${index + 1}`}
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-spruce-500">
                At least 2 uniquely named stages are required. Probabilities must be whole numbers between 0 and 100.
              </p>
            </div>
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
