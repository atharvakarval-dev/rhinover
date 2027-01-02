import { useCallback, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { ROUTES } from "@/constants/routes";
import { useResendOtpGenericApi } from "@/hooks/http-api/auth/useResendOtpGenericApi";
import { useResetPasswordApi } from "@/hooks/http-api/auth/useResetPasswordApi";

const resetPasswordSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  otpCode: z.string().regex(/^\d{6}$/, "Enter the six-digit code"),
  newPassword: z.string().min(8, "Use at least 8 characters").refine(value => new TextEncoder().encode(value).length <= 72, "Password is too long"),
  confirmPassword: z.string().min(1, "Password is required"),
}).refine(values => values.newPassword === values.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match" });

const initialSeconds = 300;

export const useResetPasswordForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [requestedAt, setRequestedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const secondsLeft = requestedAt ? Math.max(0, initialSeconds - Math.floor((now - requestedAt) / 1000)) : 0;
  const resendSeconds = requestedAt ? Math.max(0, 60 - Math.floor((now - requestedAt) / 1000)) : 0;

  const { mutate: handleResetPassword, isPending } = useResetPasswordApi(() => {
    sessionStorage.removeItem("rhinover-password-reset");
    router.replace(ROUTES.LOGIN.url);
  });

  const { mutate: handleResendOtp, isPending: isOtpResendPending } =
    useResendOtpGenericApi(() => {
      const timestamp = Date.now();
      setRequestedAt(timestamp);
      setNow(timestamp);
      sessionStorage.setItem("rhinover-password-reset", JSON.stringify({ email: form.getValues("email"), requestedAt: timestamp }));
      form.setValue("otpCode", "");
    });

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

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

  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem("rhinover-password-reset") || "null");
      if (saved?.email && typeof saved.requestedAt === "number") {
        form.setValue("email", saved.email);
        setRequestedAt(saved.requestedAt);
      }
    } catch { /* A direct visit can still enter an email and request a code. */ }
  }, [form]);

  const onSubmit = async (values: z.infer<typeof resetPasswordSchema>) => {
    const body = {
      email: values.email,
      otpCode: values.otpCode,
      newPassword: values.newPassword,
    };
    handleResetPassword(body);
  };

  const handleEmailEdit = () => {
    sessionStorage.removeItem("rhinover-password-reset");
    router.push(ROUTES.FORGOT_PASSWORD.url);
  };

  const onResendOtp = () => {
    if (isOtpResendPending || resendSeconds > 0) return;
    const email = form.getValues("email").trim();
    if (!z.string().email().safeParse(email).success) {
      form.setError("email", { message: "Enter a valid email address" });
      return;
    }
    const body = {
      email,
      type: "ForgotPassword" as const,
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
    resendSeconds,
    isOtpResendPending,
  };
};
