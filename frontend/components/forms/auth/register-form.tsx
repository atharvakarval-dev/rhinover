import React from "react";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { useRegisterForm } from "@/hooks/components/forms/auth/useRegisterForm";

export const RegisterForm = () => {
  const { form, onSubmit, isPending } = useRegisterForm();
  return (
    <>
      <FormContainer
        methods={form}
        onSubmit={form.handleSubmit(onSubmit)}
        footer={
          <Button loading={isPending} fullWidth type="submit">
            Submit
          </Button>
        }
      >
        <div className="grid grid-cols-2 gap-2">
          <FormTextInput
            form={form}
            name="firstName"
            label="First Name"
            placeholder="Enter your first name"
            required
          />
          <FormTextInput
            form={form}
            name="lastName"
            label="Last Name"
            placeholder="Enter your last name"
            required
          />
        </div>
        <FormTextInput
          form={form}
          name="email"
          label="Email"
          placeholder="Enter your email address"
          required
        />
        <FormTextInput
          form={form}
          name="mobileNumber"
          label="Phone Number"
          placeholder="Enter your phone number"
          type="number"
          required
        />
        <FormPasswordInputField
          form={form}
          name="password"
          label="Password"
          placeholder="Enter your password"
          required
        />
      </FormContainer>
    </>
  )
}
