"use client";

import { VerifyEmailForm } from "@/components/forms/auth/verify-email-form";
import { AuthLayout } from "@/components/layout/auth-layout";
import { ROUTES } from "@/constants/routes";

const VerifyEmail = () => (
  <AuthLayout
    title="Verify Email"
    subtitle="Enter the OTP sent to your email"
    footerText="Didn't receive the code?"
    footerLink={ROUTES.REGISTER.url}
    footerLinkLabel="Resend OTP"
  >
    <VerifyEmailForm />
  </AuthLayout>
);

export default VerifyEmail;