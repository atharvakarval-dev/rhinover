'use client';

import { ResetPasswordForm } from '@/components/forms/auth/reset-password-form';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

const ResetPassword = () => (
  <AuthLayout
    title='Reset Password'
    subtitle="Enter the six-digit code from your email, then choose a new password."
    footerLink={ROUTES.LOGIN.url}
    footerLinkLabel='Go back to login'
    >
    <ResetPasswordForm />
  </AuthLayout>
);

export default ResetPassword;
