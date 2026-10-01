import { FormContainer } from "@/components/common/form";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Button } from "@/components/ui/button";
import { useCompanyForm } from "@/hooks/components/forms/useCompanyForm";

import { CompanyFormProps } from "./company-form";

export interface CompanyDealFormProps extends CompanyFormProps {
  open: boolean;
}

export const CompanyDealForm = (props: CompanyDealFormProps) => {
  const { form, onSubmit, isPending, isCompanyUpdating } =
    useCompanyForm(props);

  return (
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
        <FormSearchableSelect
            enabled={props.open}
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
  );
};
