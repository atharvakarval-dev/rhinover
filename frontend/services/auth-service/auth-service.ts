import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ChangePasswordRequestType,
  ChangePasswordResponseType,
  ForgotPasswordRequestType,
  ForgotPasswordResponseType,
  LoginRequestType,
  LoginResponseType,
  RegisterRequestType,
  RegisterResponseType,
  ResendEmailVerificationOtpRequestType,
  ResendEmailVerificationOtpResponseType,
  ResendOtpRequestType,
  ResendOtpResponseType,
  ResetPasswordRequestType,
  ResetPasswordResponseType,
  VerifyEmailRequestType,
  VerifyEmailResponseType,
} from "@/services/auth-service/iauth-service";

export const registerService = async (
  body: RegisterRequestType,
): Promise<RegisterResponseType> =>
  await handleRequest<RegisterResponseType, RegisterRequestType>(
    "post",
    apiEndpoints.register,
    body,
  );

export const loginService = async (
  body: LoginRequestType,
): Promise<LoginResponseType> =>
  await handleRequest<LoginResponseType, LoginRequestType>(
    "post",
    apiEndpoints.login,
    body,
  );

export const verifyEmailService = async (
  body: VerifyEmailRequestType,
): Promise<VerifyEmailResponseType> =>
  await handleRequest<VerifyEmailResponseType, VerifyEmailRequestType>(
    "post",
    apiEndpoints.verifyEmail,
    body,
  );

export const resendEmailVerificationOtpService = async (
  body: ResendEmailVerificationOtpRequestType,
): Promise<ResendEmailVerificationOtpResponseType> =>
  await handleRequest<
    ResendEmailVerificationOtpResponseType,
    ResendEmailVerificationOtpRequestType
  >("post", apiEndpoints.resendOTP, body);

export const resendOtpService = async (
  body: ResendOtpRequestType,
): Promise<ResendOtpResponseType> =>
  await handleRequest<ResendOtpResponseType, ResendOtpRequestType>(
    "post",
    apiEndpoints.resendOTP,
    body,
  );

export const forgotPasswordService = async (
  body: ForgotPasswordRequestType,
): Promise<ForgotPasswordResponseType> =>
  await handleRequest<ForgotPasswordResponseType, ForgotPasswordRequestType>(
    "post",
    apiEndpoints.forgotPassword,
    body,
  );

export const resetPasswordService = async (
  body: ResetPasswordRequestType,
): Promise<ResetPasswordResponseType> =>
  await handleRequest<ResetPasswordResponseType, ResetPasswordRequestType>(
    "post",
    apiEndpoints.resetPassword,
    body,
  );

export const changePasswordService = async (
  body: ChangePasswordRequestType,
): Promise<ChangePasswordResponseType> =>
  await handleRequest<ChangePasswordResponseType, ChangePasswordRequestType>(
    "post",
    apiEndpoints.changePassword,
    body,
  );
