'use client';

import { ForgotPasswordForm } from '@/components/forms/auth/forgot-password-form';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

const ForgotPassword = () => (
  <AuthLayout
    title='Forgot Password?'
    subtitle="No worries, we'll send you reset instructions."
    footerLink={ROUTES.LOGIN.url}
    footerLinkLabel='Go back to login'
    >
    <ForgotPasswordForm />
  </AuthLayout>
);

export default ForgotPassword;
