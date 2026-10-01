import { useCallback, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ROUTES } from "@/constants/routes";
import { useResendOtpGenericApi } from "@/hooks/http-api/auth/useResendOtpGenericApi";
import { useResetPasswordApi } from "@/hooks/http-api/auth/useResetPasswordApi";

const resetPasswordSchema = z.object({
  email: z.string().min(1, "Email is required"),
  otpCode: z.string().min(1, "OTP is required"),
  newPassword: z.string().min(1, "Password is required"),
  confirmPassword: z.string().min(1, "Password is required"),
});

const initialSeconds = 300;

export const useResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  const { mutate: handleResetPassword, isPending } = useResetPasswordApi(() => {
    router.replace(ROUTES.LOGIN.url);
  });

  const { mutate: handleResendOtp, isPending: isOtpResendPending } =
    useResendOtpGenericApi(() => {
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

  const form = useForm<z.infer<typeof resetPasswordSchema>>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      email: searchParams.get("email") || "",
      otpCode: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  const onSubmit = async (values: z.infer<typeof resetPasswordSchema>) => {
    const body = {
      email: values.email,
      otpCode: values.otpCode,
      newPassword: values.newPassword,
    };
    handleResetPassword(body);
  };

  const handleEmailEdit = () => {
    const email = searchParams.get("email") || "";
    router.push(`${ROUTES.FORGOT_PASSWORD.url}?email=${email}`);
  };

  const onResendOtp = () => {
    const email = form.getValues("email");
    const body = {
      email,
      type: "FORGOT_PASSWORD" as const,
    };
    handleResendOtp(body);
  };

  return {
    form,
    onSubmit,
    isPending,
    handleEmailEdit,
    onResendOtp,
    formatTime,
    secondsLeft,
    isOtpResendPending,
  };
};
