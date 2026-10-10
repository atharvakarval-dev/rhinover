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
          Reset Password & Sign In &rarr;
        </Button>
      }
    >
      <div className="space-y-3.5">
        <FormTextInput
          form={form}
          name="email"
          label="Email Address"
          placeholder="name@company.com"
          required
          disabled
          icon={
            <Pencil size={15} strokeWidth={1.8} onClick={handleEmailEdit} className="cursor-pointer text-spruce-mist hover:text-spruce-900" />
          }
        />
        <div>
          <FormPasswordInputField
            form={form}
            name="otpCode"
            label="Verification Code (OTP)"
            placeholder="Enter the 6-digit code"
            required
          />
          <div className="flex items-center justify-end mt-1.5 text-spruce-mist text-xs">
            {secondsLeft > 0 ? (
              <span className="text-[11px] font-[475]">
                Code expires in {formatTime(secondsLeft)}
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onResendOtp()}
                className="cursor-pointer text-xs font-medium text-spruce-900 hover:underline underline-offset-4"
              >
                Resend Code
              </button>
            )}
          </div>
        </div>
        <FormPasswordInputField
          form={form}
          name="newPassword"
          label="New Password"
          placeholder="Enter new password"
          required
        />
        <FormPasswordInputField
          form={form}
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-enter new password"
          required
        />
      </div>
    </FormContainer>
  );
};
