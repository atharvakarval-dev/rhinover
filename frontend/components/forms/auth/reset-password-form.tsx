import React from "react";

import { Pencil } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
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
    resendSeconds,
    isOtpResendPending,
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
          Reset Password &rarr;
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
          readOnly={secondsLeft > 0}
          type="email"
          autoComplete="email"
          icon={
            <button type="button" aria-label="Change email address" onClick={handleEmailEdit} className="text-spruce-mist hover:text-spruce-900"><Pencil size={15} strokeWidth={1.8} /></button>
          }
        />
        <div>
          <FormPasswordInputField
            form={form}
            name="otpCode"
            label="Verification Code (OTP)"
            placeholder="Enter the 6-digit code"
            autoComplete="one-time-code"
            inputMode="numeric"
            maxLength={6}
            required
          />
          <div className="flex items-center justify-between gap-2 mt-1.5 text-spruce-mist text-xs">
            <span>{secondsLeft > 0 ? `Code expires in ${formatTime(secondsLeft)}` : "Request a new code if needed."}</span>
            <button
              type="button"
              onClick={onResendOtp}
              disabled={resendSeconds > 0 || isOtpResendPending || isPending}
              className="text-xs font-medium text-spruce-900 hover:underline disabled:opacity-50"
            >
              {isOtpResendPending ? "Sending..." : resendSeconds > 0 ? `Resend in ${resendSeconds}s` : "Resend code"}
            </button>
          </div>
        </div>
        <FormPasswordInputField
          form={form}
          name="newPassword"
          label="New Password"
          placeholder="Enter new password"
          autoComplete="new-password"
          required
        />
        <FormPasswordInputField
          form={form}
          name="confirmPassword"
          label="Confirm Password"
          placeholder="Re-enter new password"
          autoComplete="new-password"
          required
        />
      </div>
    </FormContainer>
  );
};
