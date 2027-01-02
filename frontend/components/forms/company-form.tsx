import React from "react";
import { X, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { CustomPropertyEditor } from "@/components/common/custom-property-editor";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useCompanyForm } from "@/hooks/components/forms/useCompanyForm";
import { CreateCompanyResponseType } from "@/services/companies/icompanies-service";

export interface CompanyFormProps {
  onClose?: (data?: CreateCompanyResponseType) => void;
  id?: number | string | undefined;
}

export const CompanyForm = (props: CompanyFormProps) => {
  const { onClose } = props;
  const {
    form,
    onSubmit,
    open,
    setOpen,
    isPending,
    handleClose,
    isCompanyUpdating,
    setCustomValues,
  } = useCompanyForm({ ...props, onClose });

  return (
    <Drawer open={open} onClose={() => handleClose()} direction="right">
      {!props.id && (
        <Button
          onClick={() => setOpen(true)}
          className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Plus className="size-3.5" />
          Add Company
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
              <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
              Account Directory
            </div>
            <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
              {props.id ? "Edit Organization" : "Create New Organization"}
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
                  loading={isPending || isCompanyUpdating}
                  fullWidth
                  type="submit"
                  className="rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
                >
                  {props.id ? "Save Changes" : "Create Organization"}
                </Button>
              </div>
            }
          >
            <FormTextInput
              form={form}
              name="name"
              label="Company Name"
              placeholder="e.g. Acme Corporation"
              required
            />
            <FormTextInput
              form={form}
              name="domain"
              label="Company Domain"
              placeholder="e.g. acme.com"
              required
            />
            <FormTextInput
              form={form}
              name="industry"
              label="Industry Classification"
              placeholder="e.g. Cloud Infrastructure"
            />
            <div className="grid grid-cols-2 gap-2">
              <FormTextInput
                form={form}
                name="city"
                label="City"
                placeholder="e.g. San Francisco"
              />
              <FormTextInput
                form={form}
                name="state"
                label="State / Province"
                placeholder="e.g. CA"
              />
            </div>
            <FormTextInput
              form={form}
              name="country"
              label="Country"
              placeholder="e.g. United States"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="owner"
              label="Account Executive / Owner"
              placeholder="Assign team owner"
              mode="single"
              allowClear={false}
              component={SearchableUsereSelect}
              required
            />
            {open && (
              <CustomPropertyEditor
                objectType="company"
                recordId={props.id ? Number(props.id) : undefined}
                onDraft={setCustomValues}
              />
            )}
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
