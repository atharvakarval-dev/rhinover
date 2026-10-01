import React from "react";

import { Pencil } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { useResetPasswordForm } from "@/hooks/components/forms/auth/useResetPassword";

export const ResetPasswordForm = () => {
  const {
    form,
    onSubmit,
    isPending,
    handleEmailEdit,
    onResendOtp,
    formatTime,
    secondsLeft,
  } = useResetPasswordForm();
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
        <FormTextInput
          form={form}
          name="email"
          label="Email"
          placeholder="Enter your email address"
          required
          disabled
          icon={
            <Pencil size={16} strokeWidth={1.7} onClick={handleEmailEdit} />
          }
        />
        <div>
          <FormPasswordInputField
            form={form}
            name="otpCode"
            label="OTP"
            placeholder="Enter your OTP"
            required
          />
          <div className="flex items-center justify-end mt-2 text-muted-foreground">
            {secondsLeft > 0 ? (
              <Text variant="caption">
                OTP will expire in {formatTime(secondsLeft)}
              </Text>
            ) : (
              <Text
                onClick={() => onResendOtp()}
                className="cursor-pointer"
                color="primary"
                variant="caption"
              >
                Resend OTP
              </Text>
            )}
          </div>
        </div>
        <FormPasswordInputField
          form={form}
          name="newPassword"
          label="Password"
          placeholder="Enter your password"
          required
        />
        <FormPasswordInputField
          form={form}
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-Type your password"
          required
        />
      </FormContainer>
    </>
  );
};
