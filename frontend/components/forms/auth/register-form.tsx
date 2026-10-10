import React from "react";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { useRegisterForm } from "@/hooks/components/forms/auth/useRegisterForm";

export const RegisterForm = () => {
  const { form, onSubmit, isPending } = useRegisterForm();

  return (
    <FormContainer
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <Button
          loading={isPending}
          variant="verdant"
          size="lg"
          fullWidth
          type="submit"
          className="mt-3 text-sm font-medium"
        >
          Create Workspace Account &rarr;
        </Button>
      }
    >
      <div className="space-y-3.5">
        <div className="grid grid-cols-2 gap-3">
          <FormTextInput
            form={form}
            name="firstName"
            label="First Name"
            placeholder="Jane"
            required
          />
          <FormTextInput
            form={form}
            name="lastName"
            label="Last Name"
            placeholder="Doe"
            required
          />
        </div>
        <FormTextInput
          form={form}
          name="email"
          label="Work Email"
          placeholder="name@company.com"
          required
        />
        <FormTextInput
          form={form}
          name="mobileNumber"
          label="Phone Number"
          placeholder="+1 (555) 000-0000"
          type="number"
          required
        />
        <FormPasswordInputField
          form={form}
          name="password"
          label="Set Password"
          placeholder="Create a secure password"
          required
        />
      </div>
    </FormContainer>
  );
};
