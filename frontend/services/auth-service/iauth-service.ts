import { Response } from '@/config/http-api/http-api.d';

export interface RegisterRequestType {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  password: string;
}

export type RegisterResponseType = Response<{
  message?: string;
  token?: string;
}>;

export interface LoginRequestType {
  email: string;
  password: string;
}

export interface OrganizationSummary {
  id: number;
  name: string;
}

export type LoginResponseType = Response<{
  token: string;
  organization: OrganizationSummary | null;
  id: number;
  email: string;
  firstName: string;
  lastName: string;
}>;

export interface UserWithOrganization {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  organization: OrganizationSummary | null;
}

export interface VerifyEmailRequestType {
  email: string;
  otpCode: string;
}

export type VerifyEmailResponseType = Response<{
  accessToken?: string;
  user?: {
    id: string;
    email: string;
    name: string;
  };
}>;

export interface ResendEmailVerificationOtpRequestType {
  email: string;
  type: 'AccountVerification' | 'ACCOUNT_VERIFICATION' | 'ForgotPassword' | 'FORGOT_PASSWORD';
}

export type ResendEmailVerificationOtpResponseType = Response<Record<string, unknown>>;

export interface ResendOtpRequestType {
  email: string;
  type: 'AccountVerification' | 'ACCOUNT_VERIFICATION' | 'ForgotPassword' | 'FORGOT_PASSWORD';
}

export type ResendOtpResponseType = Response<Record<string, unknown>>;

export interface ForgotPasswordRequestType {
  email: string;
}

export type ForgotPasswordResponseType = Response<Record<string, unknown>>;

export interface ResetPasswordRequestType {
  email: string;
  otpCode: string;
  newPassword: string;
}

export type ResetPasswordResponseType = Response<Record<string, unknown>>;

export interface ChangePasswordRequestType {
  password: string;
  newPassword: string;
}

export type ChangePasswordResponseType = Response<Record<string, unknown>>;
