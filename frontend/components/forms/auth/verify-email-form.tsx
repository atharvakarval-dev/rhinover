"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { useEmailVerificationApi } from "@/hooks/http-api/auth/useEmailVerificationApi";
import { useResendEmailVerificationOtpApi } from "@/hooks/http-api/auth/useResendOtpApi";

const verifyEmailSchema = z.object({
  email: z.string().min(1, "Email is required"),
  otpCode: z.string().min(1, "OTP is required"),
});

export const VerifyEmailForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromUrl = searchParams.get("email") || "";

  const {
    mutate: handleVerifyEmail,
    isPending: isVerifying,
  } = useEmailVerificationApi((response) => {
    if (response.message) {
      router.replace(ROUTES.LOGIN.url);
    }
  });

  const { mutate: handleResendOtp } = useResendEmailVerificationOtpApi(() => {
    // OTP resent successfully
  });

  const form = useForm<z.infer<typeof verifyEmailSchema>>({
    resolver: zodResolver(verifyEmailSchema),
    defaultValues: {
      email: emailFromUrl,
      otpCode: "",
    },
  });

  const onSubmit = (values: z.infer<typeof verifyEmailSchema>) => {
    handleVerifyEmail(values);
  };

const handleResend = () => {
    handleResendOtp({ email: form.getValues("email"), type: "ACCOUNT_VERIFICATION" });
  };

  return (
    <FormContainer
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <Button loading={isVerifying} fullWidth type="submit">
          Verify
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
      />
      <FormTextInput
        form={form}
        name="otpCode"
        label="OTP Code"
        placeholder="Enter 6-digit OTP"
        required
        maxLength={6}
      />
      <div className="flex justify-end mt-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={handleResend}
          className="text-sm"
        >
          Resend OTP
        </Button>
      </div>
    </FormContainer>
  );
};