'use client';

import { LoginForm } from '@/components/forms/auth/login-form';
import { AuthLayout } from '@/components/layout/auth-layout';
import { ROUTES } from '@/constants/routes';

const Login = () => (
  <AuthLayout
    title='Login'
    subtitle='Enter your Email ID and Password'
    footerText='Don&apos;t have an account?'
    footerLink={ROUTES.REGISTER.url}
    footerLinkLabel='Create an Account'
    >
    <LoginForm />
  </AuthLayout>
);

export default Login;
