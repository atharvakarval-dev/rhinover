export interface EmailAccountItem {
  id: number;
  email: string;
  name?: string;
  provider: 'gmail' | 'outlook' | 'smtp' | string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ListEmailAccountsResponse {
  accounts: EmailAccountItem[];
  total?: number;
}

export interface EmailProviderDetectionResponse {
  provider: 'gmail' | 'outlook' | 'smtp' | string;
  authUrl: string | null;
}

export interface RegisterSmtpAccountRequest {
  email: string;
  password?: string;
  useSameCredentials?: boolean;
  smtp: {
    host: string;
    port: number;
    username?: string;
    password?: string;
  };
  imap?: {
    host?: string;
    port?: number;
    username?: string;
    password?: string;
  };
  trustInvalidCertificate?: boolean;
}
