import React from "react";
import { Trash, X, PlusCircle, GripVertical, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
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
          className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-3.5" />
          Add Pipeline
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
              <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
              Revenue Engine
            </div>
            <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
              Create Sales Pipeline
            </h2>
          </div>
          <button
            type="button"
            className="size-8 rounded-[4px] border border-spruce-700/80 bg-spruce-800 text-pure-white hover:bg-spruce-700 hover:border-verdant-400/50 transition-all flex items-center justify-center cursor-pointer shadow-xs"
            onClick={handleClose}
            aria-label="Close"
          >
            <X className="size-4 text-pure-white stroke-[2.5]" />
          </button>
        </div>

        <div className="p-6 h-full overflow-y-auto space-y-4">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <div className="pt-4 border-t border-charcoal-100 mt-6">
                <Button
                  loading={isPending}
                  fullWidth
                  type="submit"
                  className="rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
                >
                  Create Pipeline Blueprint
                </Button>
              </div>
            }
          >
            <FormTextInput
              form={form}
              name="name"
              label="Pipeline Blueprint Name"
              placeholder="e.g. Enterprise Mid-Market Funnel"
              required
            />

            <div className="pt-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium uppercase tracking-wider text-spruce-700">
                  Funnel Stages & Win Probabilities
                </span>
                <button
                  type="button"
                  onClick={() => append({ value: "", probability: "0" })}
                  className="inline-flex items-center gap-1 text-xs text-spruce-900 font-medium hover:text-verdant-700"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Add Stage
                </button>
              </div>

              {/* === DRAGGABLE STAGES === */}
              <div ref={stagesList} className="space-y-2">
                {fields.map((field, index) => {
                  return (
                    <div
                      key={field.id}
                      className="flex items-center gap-2 rounded-[2px] border border-charcoal-100 bg-cream-50/50 hover:bg-cream-100/60 p-2.5 transition-colors cursor-grab active:cursor-grabbing"
                    >
                      <div className="text-spruce-400 hover:text-spruce-700">
                        <GripVertical className="w-4 h-4" />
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
                        <div className="w-24">
                          <FormTextInput
                            form={form}
                            {...form.register(`stages.${index}.probability`)}
                            type="number"
                            label=""
                            placeholder="Win %"
                            required
                          />
                        </div>
                      </div>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() => remove(index)}
                          className="p-1 text-spruce-400 hover:text-zest-700 transition-colors"
                        >
                          <Trash className="w-4 h-4" />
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
