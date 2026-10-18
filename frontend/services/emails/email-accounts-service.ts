import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ListEmailAccountsResponse,
  EmailProviderDetectionResponse,
  RegisterSmtpAccountRequest,
} from "./iemail-accounts-service";

export const getEmailAccountsService = (): Promise<ListEmailAccountsResponse> =>
  handleRequest("get", apiEndpoints.emailAccounts);

export const getEmailOAuthUrlService = (
  provider: "google" | "microsoft" | "gmail" | "outlook" | string
): Promise<EmailProviderDetectionResponse> =>
  handleRequest("get", apiEndpoints.emailAccountAuthUrl(provider));

export const detectEmailProviderService = (
  email: string
): Promise<EmailProviderDetectionResponse> =>
  handleRequest("get", apiEndpoints.emailAccountProvider(email));

export const registerSmtpAccountService = (
  data: RegisterSmtpAccountRequest
): Promise<{ message: string }> =>
  handleRequest("post", apiEndpoints.emailAccountRegisterSmtp, data);

export const testEmailAccountService = (
  id: number
): Promise<{ success: boolean; message: string }> =>
  handleRequest("post", apiEndpoints.emailAccountTest(id));

export const deleteEmailAccountService = (
  id: number
): Promise<{ success: boolean; message: string }> =>
  handleRequest("delete", apiEndpoints.emailAccountDelete(id));
