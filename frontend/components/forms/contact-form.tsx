import React from "react";
import { X, Plus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { SearchableCompanySelect } from "@/components/common/searchable-company-select";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useContactForm } from "@/hooks/components/forms/useContactForm";
import { CreateContactResponseType } from "@/services/contacts/icontacts-service";

export interface ContactFormProps {
  onClose?: (data?: CreateContactResponseType) => void;
  id: number | string | null | undefined;
}

export const ContactForm = (props: ContactFormProps) => {
  const { onClose } = props;
  const {
    form,
    onSubmit,
    open,
    contactDetail,
    setOpen,
    isPending,
    handleClose,
    isContactUpdating,
  } = useContactForm({ ...props, onClose });

  return (
    <Drawer open={open} onClose={() => handleClose()} direction="right">
      {!props.id && (
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full px-4 h-9 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae] transition-all gap-1.5"
        >
          <Plus className="w-4 h-4" />
          Add Contact
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-800">
          <div>
            <div className="text-[10px] font-medium tracking-wide uppercase text-verdant-300">
              People Directory
            </div>
            <div className="text-base font-normal text-cream-50 font-display">
              {contactDetail?.id ? "Edit Stakeholder" : "Create New Contact"}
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
                  loading={isPending || isContactUpdating}
                  fullWidth
                  type="submit"
                  className="rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
                >
                  {contactDetail?.id ? "Save Changes" : "Create Contact"}
                </Button>
              </div>
            }
          >
            <div className="grid grid-cols-2 gap-2">
              <FormTextInput
                form={form}
                name="firstName"
                label="First Name"
                placeholder="e.g. Elena"
                required
              />
              <FormTextInput
                form={form}
                name="lastName"
                label="Last Name"
                placeholder="e.g. Vance"
              />
            </div>
            <FormTextInput
              form={form}
              name="email"
              label="Work Email Address"
              placeholder="e.g. elena@acme.com"
              required
            />
            <div className="grid grid-cols-2 gap-2">
              <FormTextInput
                form={form}
                name="contactNumber"
                label="Direct Phone Number"
                placeholder="e.g. +1 415 555 0192"
              />
              <FormTextInput
                form={form}
                name="jobTitle"
                label="Job Title"
                placeholder="e.g. VP of Product"
              />
            </div>
            <FormTextInput
              form={form}
              name="companyName"
              label="Company Name"
              placeholder="e.g. Acme Corporation"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="associatedCompany"
              label="Associated Account Record"
              placeholder="Search companies"
              mode="single"
              allowClear
              component={SearchableCompanySelect}
            />
            <div className="grid grid-cols-3 gap-2">
              <FormTextInput
                form={form}
                name="city"
                label="City"
                placeholder="Austin"
              />
              <FormTextInput
                form={form}
                name="state"
                label="State"
                placeholder="TX"
              />
              <FormTextInput
                form={form}
                name="country"
                label="Country"
                placeholder="USA"
              />
            </div>
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="owner"
              label="Contact Owner"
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
