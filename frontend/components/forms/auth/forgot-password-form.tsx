import React from "react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { useForgotPasswordForm } from "@/hooks/components/forms/auth/useForgotPassword";

export const ForgotPasswordForm = () => {
  const { form, onSubmit, isPending } = useForgotPasswordForm();

  return (
    <FormContainer
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <>
          <Button loading={isPending} fullWidth type="submit">
            Submit
          </Button>
        </>
      }
    >
      <FormTextInput
        form={form}
        name="email"
        label="Email"
        placeholder="Enter your email address"
        required
      />
    </FormContainer>
  )
}
