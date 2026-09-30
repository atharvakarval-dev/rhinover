import { FormContainer } from "@/components/common/form";
import { Button } from "@/components/ui/button";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { useContactForm } from "@/hooks/components/forms/useContactForm";
import { ContactDetailType } from "@/services/contacts/icontacts-service";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { ContactFormProps } from "./contact-form";

export interface ContactDealFormProps extends ContactFormProps {
  open: boolean;
}

export const ContactDealForm = (props: ContactDealFormProps) => {
  const { form, onSubmit, isPending, isContactUpdating } =
    useContactForm(props);

  return (
    <div className="p-4 h-full overflow-auto">
        <FormContainer
        methods={form}
        onSubmit={form.handleSubmit(onSubmit)}
        footer={
            <Button loading={isPending || isContactUpdating} fullWidth type="submit">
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
        <FormSearchableSelect
            enabled={props.open}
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
  );
};
