import React from "react";
import { X, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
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
  } = useCompanyForm({ ...props, onClose });

  return (
    <Drawer open={open} onClose={() => handleClose()} direction="right">
      {!props.id && (
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full px-4 h-9 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae] transition-all gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Company
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-800">
          <div>
            <div className="text-[10px] font-medium tracking-wide uppercase text-verdant-300">
              Account Directory
            </div>
            <div className="text-base font-normal text-cream-50 font-display">
              {props.id ? "Edit Organization" : "Create New Organization"}
            </div>
          </div>
          <button
            type="button"
            className="p-1 rounded-full text-spruce-300 hover:text-cream-50 hover:bg-spruce-800 transition-colors"
            onClick={handleClose}
          >
            <X className="w-4 h-4" />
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
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
