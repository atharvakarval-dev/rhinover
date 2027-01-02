'use client';

import { ForgotPasswordForm } from '@/components/forms/auth/forgot-password-form';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

const ForgotPassword = () => (
  <AuthLayout
    title='Forgot Password?'
    subtitle="Enter your account email to request a password reset code."
    footerLink={ROUTES.LOGIN.url}
    footerLinkLabel='Go back to login'
    >
    <ForgotPasswordForm />
  </AuthLayout>
);

export default ForgotPassword;
