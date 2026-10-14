import React from "react";
import { X, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { cn } from "@/lib/utils";
import { FormDatePicker } from "@/components/common/form/input-fields/form-date-picker";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
import { SearchablePipelineSelect } from "@/components/common/searchable-pipeline-select";
import { SelectOption } from "@/components/common/searchable-select";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import {
  AMOUNT_CURRENCY_TYPES,
  DEAL_PRIORITY_LIST,
  DEAL_TYPE_LIST,
} from "@/constants/deals";
import { useDealCreateForm } from "@/hooks/components/forms/useDealCreateForm";

import { SearchableCompanySelect } from "../common/searchable-company-select";
import { SearchableContactSelect } from "../common/searchable-contact-select";

export interface DealCreateFormProps {
  children: React.ReactNode;
  defaultPipeline: SelectOption[];
  defaultStage?: SelectOption[];
  triggerClassName?: string;
}

export const DealCreateForm = (props: DealCreateFormProps) => {
  const { defaultPipeline, defaultStage } = props;
  const {
    form,
    selectedPipelineStages,
    onSubmit,
    open,
    setOpen,
    isPending,
  } = useDealCreateForm({ ...props, defaultPipeline, defaultStage });

  return (
    <Drawer
      open={open}
      onClose={() => {
        if (!isPending) {
          setOpen(false);
        }
      }}
      direction="right"
    >
      <Button
        onClick={() => setOpen(true)}
        className={cn(
          "rounded-[6px] px-3.5 h-8.5 bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium shadow-xs text-xs flex items-center gap-1.5 transition-colors cursor-pointer",
          props.triggerClassName
        )}
      >
        {props.children}
      </Button>

      <DrawerContent className="bg-pure-white border-l border-charcoal-200 max-w-lg w-full">
        <DrawerTitle hidden />
        {/* Refined Executive Drawer Header */}
        <div className="bg-pure-white px-6 py-4 flex items-center justify-between border-b border-charcoal-200">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-wider uppercase text-spruce-600">
              <span className="size-1.5 rounded-full bg-spruce-600" />
              Opportunity Blueprint
            </div>
            <h2 className="text-base font-semibold text-spruce-950 tracking-tight">
              Create Deal Record
            </h2>
          </div>
          <button
            type="button"
            className="size-7 rounded-[6px] border border-charcoal-200 bg-pure-white text-charcoal-500 hover:text-spruce-900 hover:bg-charcoal-100 transition-all flex items-center justify-center cursor-pointer shadow-2xs"
            onClick={() => setOpen(false)}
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
                  onClick={() => setOpen(false)}
                  className="rounded-[6px] border-charcoal-200 text-xs h-9 px-4 font-normal hover:bg-charcoal-50"
                >
                  Cancel
                </Button>
                <Button
                  loading={isPending}
                  type="submit"
                  className="rounded-[6px] bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium shadow-xs text-xs h-9 px-5 cursor-pointer"
                >
                  Create Opportunity
                </Button>
              </div>
            }
          >
            <FormTextInput
              form={form}
              name="name"
              label="Deal Name"
              placeholder="e.g. Acme Corp Enterprise Expansion"
              required
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="pipeline"
              label="Sales Pipeline"
              placeholder="Select target pipeline"
              mode="single"
              allowClear={false}
              component={SearchablePipelineSelect}
              required
            />
            <FormSearchableSelect
              form={form}
              name="stage"
              label="Initial Funnel Stage"
              placeholder="Select starting stage"
              mode="single"
              options={selectedPipelineStages}
              allowClear={false}
              required
            />
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-1">
                <FormSearchableSelect
                  form={form}
                  name="currency"
                  label="Currency"
                  placeholder="USD"
                  options={AMOUNT_CURRENCY_TYPES}
                  mode="single"
                  allowClear={false}
                />
              </div>
              <div className="col-span-2">
                <FormTextInput
                  form={form}
                  name="amount"
                  label="Contract Amount"
                  placeholder="50,000"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <FormSearchableSelect
                form={form}
                name="dealType"
                label="Deal Type"
                placeholder="Select type"
                options={DEAL_TYPE_LIST}
                mode="single"
                allowClear={false}
              />
              <FormSearchableSelect
                form={form}
                name="priority"
                label="Priority Tier"
                placeholder="Select priority"
                options={DEAL_PRIORITY_LIST}
                mode="single"
                allowClear={false}
              />
            </div>
            <FormDatePicker
              form={form}
              name="closeDate"
              label="Estimated Close Date"
              placeholder="Target close date"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="contacts"
              label="Associated Contacts"
              placeholder="Search contacts"
              component={SearchableContactSelect}
              maxVisibleTags={1}
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="companies"
              label="Associated Account"
              placeholder="Search companies"
              component={SearchableCompanySelect}
              maxVisibleTags={1}
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="owner"
              label="Opportunity Owner"
              placeholder="Assign team owner"
              mode="single"
              allowClear={false}
              component={SearchableUsereSelect}
              required
            />
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
