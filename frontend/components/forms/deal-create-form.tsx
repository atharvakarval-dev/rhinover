import React from "react";
import { X, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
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
        className={`rounded-full px-4 h-9 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae] transition-all ${
          props.triggerClassName || ""
        }`}
      >
        {props.children}
      </Button>

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
              <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
              New Opportunity
            </div>
            <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
              Create Deal Record
            </h2>
          </div>
          <button
            type="button"
            className="size-8 rounded-[4px] border border-spruce-700/80 bg-spruce-800 text-pure-white hover:bg-spruce-700 hover:border-verdant-400/50 transition-all flex items-center justify-center cursor-pointer shadow-xs"
            onClick={() => setOpen(false)}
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
