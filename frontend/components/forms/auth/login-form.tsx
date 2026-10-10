import React from "react";

import Link from "next/link";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useLoginForm } from "@/hooks/components/forms/auth/useLoginForm";

export const LoginForm = () => {
  const { form, onSubmit, isPending } = useLoginForm();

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
          Sign into Workspace &rarr;
        </Button>
      }
    >
      <div className="space-y-4">
        <FormTextInput
          form={form}
          name="email"
          label="Work Email"
          placeholder="name@company.com"
          required
        />
        <FormPasswordInputField
          form={form}
          name="password"
          label="Password"
          placeholder="Enter your account password"
          required
        />
        <div className="flex justify-end pt-1">
          <Link
            href={ROUTES.FORGOT_PASSWORD.url}
            className="text-xs text-[#354d51] hover:text-[#032125] hover:underline underline-offset-4 transition-colors font-[475]"
          >
            Forgot Password?
          </Link>
        </div>
      </div>
    </FormContainer>
  );
};
