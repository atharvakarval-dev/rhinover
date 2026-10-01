import { X } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
import { SearchableCompanySelect } from "@/components/common/searchable-company-select";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Text } from "@/components/common/text";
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
        <Button onClick={() => setOpen(true)} className="mr-2">
          Add
        </Button>
      )}
      <DrawerContent>
        <DrawerTitle hidden />
        <div className="bg-primary p-4 mb-4 flex justify-between">
          <Text color="primaryForeground">
            {contactDetail?.id ? "Edit Contact" : "Create Contact"}
          </Text>
          <Icon
            icon={X}
            size="sm"
            className="cursor-pointer"
            color="primaryForeground"
            onClick={handleClose}
          />
        </div>
        <div className="p-4 h-full overflow-auto">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <Button
                loading={isPending || isContactUpdating}
                fullWidth
                type="submit"
              >
                Save
              </Button>
            }
          >
            <FormTextInput
              form={form}
              name="firstName"
              label="First Name"
              placeholder="Enter first name"
              required
            />
            <FormTextInput
              form={form}
              name="lastName"
              label="Last Name"
              placeholder="Enter last name"
            />
            <FormTextInput
              form={form}
              name="email"
              label="Email"
              placeholder="Enter email"
              required
            />
            <FormTextInput
              form={form}
              name="contactNumber"
              label="Contact Number"
              placeholder="Enter contact number"
            />
            <FormTextInput
              form={form}
              name="jobTitle"
              label="Job Title"
              placeholder="Enter job title"
            />
            <FormTextInput
              form={form}
              name="companyName"
              label="Company"
              placeholder="Enter company name"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="associatedCompany"
              label="Associated Company"
              placeholder="Search companies"
              mode="single"
              allowClear
              component={SearchableCompanySelect}
            />
            <FormTextInput
              form={form}
              name="city"
              label="City"
              placeholder="Enter city"
            />
            <FormTextInput
              form={form}
              name="state"
              label="State"
              placeholder="Enter state"
            />
            <FormTextInput
              form={form}
              name="country"
              label="Country"
              placeholder="Enter country"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="owner"
              label="Contact Owner"
              placeholder="Select contact owner"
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
