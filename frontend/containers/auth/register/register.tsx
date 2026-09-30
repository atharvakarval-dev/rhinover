'use client';

import { RegisterForm } from '@/components/forms/auth/register-form';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

const Register = () => (
  <AuthLayout
    title='Registration'
    subtitle='Enter your details to get started'
    footerText='Already have an account?'
    footerLink={ROUTES.LOGIN.url}
    footerLinkLabel='Login'
    >
    <RegisterForm />
  </AuthLayout>
);

export default Register;
