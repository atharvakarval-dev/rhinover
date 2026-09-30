import React from "react";
import { FormContainer } from "@/components/common/form";
import { useLoginForm } from "@/hooks/components/forms/auth/useLoginForm";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { Text } from "@/components/common/text";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export const LoginForm = () => {
  const { form, onSubmit, isPending } = useLoginForm();

  return (
    <FormContainer
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <Button loading={isPending} fullWidth type="submit">
          Submit
        </Button>
      }
    > 
      <FormTextInput
        form={form}
        name="email"
        label="Email"
        placeholder="Enter your email address"
        required
      />
      <FormPasswordInputField
        form={form}
        name="password"
        label="Password"
        placeholder="Enter your password"
        required
      />
      <div className="flex justify-end mt-2">
        <Link href={ROUTES.FORGOT_PASSWORD.url}>
          <Text color='primary'>Forgot Password?</Text>
        </Link>
      </div>
    </FormContainer>
  )
}
