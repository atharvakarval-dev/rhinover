import { X } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Text } from "@/components/common/text";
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
  const { form, onSubmit, open, setOpen, isPending, handleClose, isCompanyUpdating } =
    useCompanyForm({ ...props, onClose });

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
          <Text color="primaryForeground">{props.id ? 'Edit Company' : 'Create Company'}</Text>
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
              <Button loading={isPending || isCompanyUpdating} fullWidth type="submit">
                Save
              </Button>
            }
          >
            <FormTextInput
              form={form}
              name="name"
              label="Name"
              placeholder="Enter company name"
              required
            />
            <FormTextInput
              form={form}
              name="domain"
              label="Domain"
              placeholder="Enter domain name"
              required
            />
            <FormTextInput
              form={form}
              name="industry"
              label="Industry"
              placeholder="Enter industry name"
            />
            <FormTextInput
              form={form}
              name="city"
              label="City"
              placeholder="Enter city name"
            />
            <FormTextInput
              form={form}
              name="state"
              label="State"
              placeholder="Enter state name"
            />
            <FormTextInput
              form={form}
              name="country"
              label="Country"
              placeholder="Enter country name"
            />
            <FormSearchableSelect
              enabled={open}
              form={form}
              name="owner"
              label="Company Owner"
              placeholder="Select company owner"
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
