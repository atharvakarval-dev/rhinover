import { useCallback, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { EmailVerificationProps } from "@/components/forms/auth/email-verification-form";
import { ROUTES } from "@/constants/routes";
import { useEmailVerificationApi } from "@/hooks/http-api/auth/useEmailVerificationApi";
import { useResendEmailVerificationOtpApi } from "@/hooks/http-api/auth/useResendOtpApi";

const verificationCodeSchema = z.object({
  otp: z.string().min(1, "OTP is required"),
});

const initialSeconds = 300;

export const useEmailVerification = (props: EmailVerificationProps) => {
  const router = useRouter();
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const { mutate: handleEmailVerification, isPending } =
    useEmailVerificationApi((response) => {
      router.replace(ROUTES.LOGIN.url);
    });

  const {
    mutate: handleResendEmailVerificationOtp,
    isPending: isOtpResendPending,
  } = useResendEmailVerificationOtpApi(() => {
    setSecondsLeft(initialSeconds);
  });

  useEffect(() => {
    if (secondsLeft <= 0) {
      return;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft]);

  const formatTime = useCallback((time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = time % 60;
    return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
  }, []);

  const form = useForm<z.infer<typeof verificationCodeSchema>>({
    resolver: zodResolver(verificationCodeSchema),
    defaultValues: { otp: "" },
  });

  const onSubmit = async (values: z.infer<typeof verificationCodeSchema>) => {
    const body = {
      email: props.email,
      otpCode: values.otp,
    };
    handleEmailVerification(body);
  };

  const onResendOtp = () => {
    const body = {
      email: props.email,
      type: "ACCOUNT_VERIFICATION" as const,
    };
    handleResendEmailVerificationOtp(body);
  };

  return {
    form,
    onSubmit,
    isPending,
    isOtpResendPending,
    onResendOtp,
    formatTime,
    secondsLeft,
  };
};
