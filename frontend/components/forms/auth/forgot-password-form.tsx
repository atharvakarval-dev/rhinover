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
        <Button
          loading={isPending}
          variant="verdant"
          size="lg"
          fullWidth
          type="submit"
          className="mt-2 text-sm font-medium"
        >
          Send Reset Instructions &rarr;
        </Button>
      }
    >
      <div className="space-y-4">
        <FormTextInput
          form={form}
          name="email"
          type="email"
          autoComplete="email"
          label="Account Email"
          placeholder="name@company.com"
          required
        />
      </div>
    </FormContainer>
  );
};
