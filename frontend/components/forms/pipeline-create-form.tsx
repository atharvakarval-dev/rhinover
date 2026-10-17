import React from "react";
import { Trash2, X, Plus, GripVertical, GitBranch } from "lucide-react";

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
    open,
    setOpen,
    isPending,
    fields,
    append,
    remove,
    stagesList,
    handleClose,
  } = usePipelineCreateForm();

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
            onSubmit={form.handleSubmit(onSubmit)}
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
                  Funnel Stages & Win Probabilities
                </span>
                <button
                  type="button"
                  onClick={() => append({ value: "", probability: "0", maxDwellHours: "" })}
                  className="inline-flex items-center gap-1 text-xs text-spruce-800 font-medium hover:text-spruce-950 cursor-pointer"
                >
                  <Plus className="size-3 text-spruce-700" />
                  Add Stage
                </button>
              </div>

              {/* === DRAGGABLE STAGES === */}
              <div ref={stagesList} className="space-y-2">
                {fields.map((field, index) => {
                  return (
                    <div
                      key={field.id}
                      className="flex items-center gap-2 rounded-[6px] border border-charcoal-200 bg-white hover:border-spruce-300 p-2 transition-all cursor-grab active:cursor-grabbing shadow-2xs"
                    >
                      <div className="text-charcoal-400 hover:text-spruce-700 pl-0.5">
                        <GripVertical className="size-4" />
                      </div>
                      <div className="flex flex-1 items-center gap-2">
                        <div className="flex-1">
                          <FormTextInput
                            form={form}
                            {...form.register(`stages.${index}.value`)}
                            label=""
                            placeholder={`Stage ${index + 1} Name`}
                            required
                          />
                        </div>
                        <div className="w-20 relative">
                          <FormTextInput
                            form={form}
                            {...form.register(`stages.${index}.probability`)}
                            type="number"
                            label=""
                            placeholder="0-100%"
                            required
                          />
                        </div>
                        <div className="w-20 relative">
                          <FormTextInput
                            form={form}
                            {...form.register(`stages.${index}.maxDwellHours`)}
                            type="number"
                            label=""
                            placeholder="SLA (hrs)"
                          />
                        </div>
                      </div>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-1.5 text-charcoal-400 hover:text-red-600 transition-colors cursor-pointer"
                          title="Remove Stage"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
