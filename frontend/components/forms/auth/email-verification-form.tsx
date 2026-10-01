"use client";

import { FormContainer } from "@/components/common/form";
import FormPasswordInputField from "@/components/common/form/input-fields/form-password-input";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { useEmailVerification } from "@/hooks/components/forms/auth/useEmailVerification";

export interface EmailVerificationProps {
  onSuccess: () => void;
  email: string;
}

const EmailVerificationForm = (props: EmailVerificationProps) => {
  const { onSuccess, email } = props;
  const { form, onSubmit, isPending, onResendOtp, formatTime, secondsLeft } =
    useEmailVerification({ onSuccess, email });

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
      <FormPasswordInputField
        form={form}
        name="otp"
        label="OTP"
        placeholder="Enter your OTP"
        required
      />
      <div className="flex items-center justify-end mt-4 text-muted-foreground">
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
    </FormContainer>
  );
};

export default EmailVerificationForm;
