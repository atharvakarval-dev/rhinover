import {
  BadRequestException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ClsService } from 'nestjs-cls';
import { google } from 'googleapis';
import { promises as dns } from 'dns';
import * as nodemailer from 'nodemailer';
import { ImapFlow } from 'imapflow';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { EmailAccount } from './entities/email-account.entity';
import { EmailProvider } from './enums/email-provider.enum';
import { RegisterSmtpAccountDto } from './dto/register-smtp-account.dto';
import { EmailOAuthCallbackDto } from './dto/email-oauth-callback.dto';
import { OAuthUserDataDto } from './dto/oauth-user-data.dto';
import {
  encrypt,
  decrypt,
  getEncryptionKey,
} from 'src/common/utils/encryption.util';
import {
  GOOGLE_OAUTH,
  MICROSOFT_OAUTH,
} from './constants/email-oauth.constant';
import { EMAIL_ACCOUNT_CONSTANTS } from './constants/email-account.constant';

interface OAuthStatePayload {
  userId: number;
  organizationId: number;
}

interface OAuthTokens {
  access_token: string;
  refresh_token?: string;
  expires_in?: number;
}

interface OAuthProfile {
  email?: string;
  mail?: string;
  userPrincipalName?: string;
  name?: string;
  displayName?: string;
}

@Injectable()
export class EmailAccountService {
  private readonly refreshPromises = new Map<number, Promise<string>>();

  constructor(
    @InjectRepository(EmailAccount)
    private readonly emailAccountRepository: Repository<EmailAccount>,
    private readonly configService: ConfigService,
    private readonly cls: ClsService,
    private readonly jwtService: JwtService,
  ) {}

  async provider(email: string) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const detectedProvider = await this.resolveProvider(email);
    const state = this.jwtService.sign(
      {
        userId: currentUser.id,
        organizationId: currentUser.organizationId,
        provider: detectedProvider,
      },
      { expiresIn: EMAIL_ACCOUNT_CONSTANTS.OAUTH_STATE_EXPIRY },
    );

    const authUrl = [EmailProvider.GMAIL, EmailProvider.OUTLOOK].includes(
      detectedProvider,
    )
      ? this.getOAuthLoginUrl(detectedProvider, state)
      : null;

    return { provider: detectedProvider, authUrl };
  }

  async getAuthUrl(providerName: string) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const providerMap: Record<string, EmailProvider> = {
      google: EmailProvider.GMAIL,
      gmail: EmailProvider.GMAIL,
      microsoft: EmailProvider.OUTLOOK,
      outlook: EmailProvider.OUTLOOK,
    };

    const provider = providerMap[providerName.toLowerCase()];
    if (!provider) {
      throw new BadRequestException(`Unsupported OAuth provider: ${providerName}`);
    }

    const state = this.jwtService.sign(
      {
        userId: currentUser.id,
        organizationId: currentUser.organizationId,
        provider,
      },
      { expiresIn: EMAIL_ACCOUNT_CONSTANTS.OAUTH_STATE_EXPIRY },
    );

    const authUrl = this.getOAuthLoginUrl(provider, state);
    return { provider, authUrl };
  }

  async processEmailOAuthCallback(
    provider: string,
    params: EmailOAuthCallbackDto,
  ) {
    const webAppUrl =
      this.configService.get<string>('WEB_APP_URL') || 'https://rhinover.com';

    if (params.error) {
      return {
        url: `${webAppUrl}/email-authenticated?status=error&message=${encodeURIComponent(
          params.error_description || params.error,
        )}`,
      };
    }

    if (!params.code || !params.state) {
      return {
        url: `${webAppUrl}/email-authenticated?status=error&message=missing_authorization_code`,
      };
    }

    const providerMap: Record<string, EmailProvider> = {
      google: EmailProvider.GMAIL,
      microsoft: EmailProvider.OUTLOOK,
    };

    const resolvedProvider = providerMap[provider.toLowerCase()];
    if (!resolvedProvider) {
      return {
        url: `${webAppUrl}/email-authenticated?status=error&message=${encodeURIComponent(
          `Unsupported OAuth provider: ${provider}`,
        )}`,
      };
    }

    try {
      return await this.processOAuthCallback(resolvedProvider, params);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Authentication failed';
      return {
        url: `${webAppUrl}/email-authenticated?status=error&message=${encodeURIComponent(
          msg,
        )}`,
      };
    }
  }

  async getValidToken(account: EmailAccount) {
    const encryptionKey = getEncryptionKey(this.configService);
    const expiryTime = account.accessTokenExpiresAt?.getTime() || 0;
    const now = Date.now();

    if (expiryTime > now + EMAIL_ACCOUNT_CONSTANTS.TOKEN_REFRESH_BUFFER_IN_MS) {
      return decrypt(account.accessToken, encryptionKey);
    }
    if (!account.refreshToken) {
      throw new BadRequestException(
        'Access token expired and no refresh token available. Please reconnect your email account.',
      );
    }

    const existingRefresh = this.refreshPromises.get(account.id);
    if (existingRefresh) return existingRefresh;

    const refreshPromise = this.performTokenRefresh(account).finally(() => {
      this.refreshPromises.delete(account.id);
    });

    this.refreshPromises.set(account.id, refreshPromise);
    return refreshPromise;
  }

  async getGoogleClient(account: EmailAccount) {
    if (account.provider !== EmailProvider.GMAIL) {
      throw new BadRequestException('Not a Gmail account.');
    }

    const client = new google.auth.OAuth2(
      this.configService.get('GOOGLE_CLIENT_ID'),
      this.configService.get('GOOGLE_CLIENT_SECRET'),
    );

    const encryptionKey = getEncryptionKey(this.configService);
    client.setCredentials({
      access_token: await this.getValidToken(account),
      refresh_token: decrypt(account.refreshToken, encryptionKey),
    });

    return client;
  }

  async registerSmtpAccount(params: RegisterSmtpAccountDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    await Promise.all([
      this.verifySmtpConnection(params),
      params.imap?.host ? this.verifyImapConnection(params) : Promise.resolve(),
    ]);

    let account = await this.emailAccountRepository.findOne({
      where: {
        email: params.email,
        provider: EmailProvider.SMTP,
        organizationId: currentUser.organizationId,
      },
    });

    if (!account) {
      account = this.emailAccountRepository.create({
        email: params.email,
        provider: EmailProvider.SMTP,
        userId: currentUser.id,
        organizationId: currentUser.organizationId,
        createdBy: currentUser.id,
      });
    }

    const encryptionKey = getEncryptionKey(this.configService);
    const useSame = params.useSameCredentials !== false;
    const imapUser = params.imap?.username || params.email;
    const imapRawPass = params.imap?.password || params.password;
    const smtpUser = useSame ? imapUser : params.smtp?.username || params.email;
    const smtpRawPass = useSame
      ? imapRawPass
      : params.smtp?.password || params.password;

    Object.assign(account, {
      updatedBy: currentUser.id,
      imapHost: params.imap?.host,
      imapPort: params.imap?.port,
      imapUsername: imapUser,
      imapPassword: encrypt(imapRawPass, encryptionKey),
      imapSecure:
        params.imap?.port === EMAIL_ACCOUNT_CONSTANTS.IMAP_PORT_SECURE,
      smtpHost: params.smtp.host,
      smtpPort: params.smtp.port,
      smtpUsername: smtpUser,
      smtpPassword: encrypt(smtpRawPass, encryptionKey),
      smtpSecure: params.smtp.port === EMAIL_ACCOUNT_CONSTANTS.SMTP_PORT_SECURE,
      trustInvalidCertificate: params.trustInvalidCertificate || false,
    });

    await this.emailAccountRepository.save(account);
    return { message: 'SMTP account has been registered successfully.' };
  }

  async findAll() {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const [accounts, total] = await this.emailAccountRepository.findAndCount({
      where: {
        userId: currentUser.id,
        organizationId: currentUser.organizationId,
      },
      order: { createdAt: 'DESC' },
    });
    return { accounts, total };
  }

  async findById(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const account = await this.emailAccountRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });
    if (!account) throw new NotFoundException('Email account not found.');
    return account;
  }

  async remove(id: number) {
    const account = await this.findById(id);
    await this.emailAccountRepository.remove(account);
    return { success: true, message: 'Email account disconnected successfully.' };
  }

  async testConnection(id: number) {
    const account = await this.findById(id);
    try {
      if (account.provider === EmailProvider.SMTP) {
        const encryptionKey = getEncryptionKey(this.configService);
        const password = decrypt(account.smtpPassword, encryptionKey);
        await this.verifySmtpConnection({
          email: account.email,
          password,
          smtp: {
            host: account.smtpHost,
            port: account.smtpPort,
            username: account.smtpUsername,
            password,
          },
          trustInvalidCertificate: account.trustInvalidCertificate,
        } as RegisterSmtpAccountDto);
      } else {
        await this.getValidToken(account);
      }
      return { success: true, message: 'Email connection verified successfully.' };
    } catch (err: unknown) {
      throw new BadRequestException(
        `Email account test failed: ${errorMessage(err)}`,
      );
    }
  }

  private async resolveProvider(email: string) {
    const domain = email.split('@')[1]?.toLowerCase();
    if (!domain) throw new BadRequestException('Invalid email address.');

    if (['gmail.com', 'googlemail.com', 'google.com'].includes(domain)) {
      return EmailProvider.GMAIL;
    }
    if (
      [
        'outlook.com',
        'hotmail.com',
        'live.com',
        'msn.com',
        'office365.com',
      ].includes(domain)
    ) {
      return EmailProvider.OUTLOOK;
    }

    try {
      const resolver = new dns.Resolver();
      resolver.setServers(['8.8.8.8', '1.1.1.1']);

      const records = await resolver.resolveMx(domain);
      const mxHosts = records.map((record) => record.exchange.toLowerCase());

      if (
        mxHosts.some(
          (host) => host.includes('google') || host.includes('googlemail'),
        )
      ) {
        return EmailProvider.GMAIL;
      }
      if (
        mxHosts.some(
          (host) =>
            host.includes('outlook') ||
            host.includes('microsoft') ||
            host.includes('hotmail'),
        )
      ) {
        return EmailProvider.OUTLOOK;
      }

      return EmailProvider.SMTP;
    } catch {
      // Graceful fallback to SMTP on network or DNS timeout
      return EmailProvider.SMTP;
    }
  }

  private async processOAuthCallback(
    provider: EmailProvider,
    params: EmailOAuthCallbackDto,
  ) {
    const webAppUrl =
      this.configService.get<string>('WEB_APP_URL') || 'https://rhinover.com';

    if (!params.state || !params.code) {
      throw new BadRequestException('Authorization code and state are required.');
    }

    const payload = this.jwtService.verify<OAuthStatePayload>(params.state);
    if (!payload?.userId)
      throw new BadRequestException('User ID missing from OAuth state.');

    const tokens = await this.exchangeOAuthCode(provider, params.code);
    const profile = await this.fetchUserProfile(provider, tokens.access_token);

    const isGmail = provider === EmailProvider.GMAIL;
    const email = isGmail
      ? profile.email
      : profile.mail || profile.userPrincipalName;
    const name = isGmail ? profile.name : profile.displayName;

    if (!tokens.access_token || !email)
      throw new BadRequestException('Invalid OAuth response.');

    const oauthUser: OAuthUserDataDto = {
      id: payload.userId,
      email,
      name,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresIn: tokens.expires_in,
    };

    await this.handleOAuthCallback(provider, oauthUser, payload.organizationId);
    return { url: `${webAppUrl}/email-authenticated?status=success` };
  }

  private async handleOAuthCallback(
    provider: EmailProvider,
    userData: OAuthUserDataDto,
    organizationId: number,
  ) {
    let account = await this.emailAccountRepository.findOne({
      where: { provider, email: userData.email, organizationId },
    });

    if (!account) {
      account = this.emailAccountRepository.create({
        email: userData.email,
        provider,
        userId: userData.id,
        organizationId,
        createdBy: userData.id,
      });
    }

    const encryptionKey = getEncryptionKey(this.configService);
    Object.assign(account, {
      updatedBy: userData.id,
      name: userData.name,
      accessToken: encrypt(userData.accessToken, encryptionKey),
      refreshToken: userData.refreshToken
        ? encrypt(userData.refreshToken, encryptionKey)
        : account.refreshToken,
      accessTokenExpiresAt: new Date(
        Date.now() +
          (userData.expiresIn ||
            EMAIL_ACCOUNT_CONSTANTS.DEFAULT_TOKEN_EXPIRY_IN_SECONDS) *
            1000,
      ),
    });

    await this.emailAccountRepository.save(account);
  }

  private async exchangeOAuthCode(
    provider: EmailProvider,
    code: string,
  ): Promise<OAuthTokens> {
    const isGmail = provider === EmailProvider.GMAIL;
    const { clientId, clientSecret, tokenUrl } = this.getOAuthConfig(provider);

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: this.getRedirectUri(provider),
        grant_type: 'authorization_code',
      }),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `Unable to reach ${isGmail ? 'Google' : 'Microsoft'} at the moment. Please try again.`,
      );
    }

    return parseOAuthTokens(await response.json());
  }

  private async fetchUserProfile(
    provider: EmailProvider,
    accessToken: string,
  ): Promise<OAuthProfile> {
    const url =
      provider === EmailProvider.GMAIL
        ? GOOGLE_OAUTH.USER_INFO_URL
        : MICROSOFT_OAUTH.GRAPH_API_URL;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        `Unable to fetch ${provider} user profile at the moment. Please try again.`,
      );
    }

    return parseOAuthProfile(await response.json());
  }

  private async performTokenRefresh(account: EmailAccount): Promise<string> {
    if (!account.refreshToken) {
      throw new BadRequestException(
        'OAuth refresh token missing. Please reconnect your email account.',
      );
    }

    const isGmail = account.provider === EmailProvider.GMAIL;
    const clientId = this.configService.get<string>(
      isGmail ? 'GOOGLE_CLIENT_ID' : 'MICROSOFT_CLIENT_ID',
    );
    const clientSecret = this.configService.get<string>(
      isGmail ? 'GOOGLE_CLIENT_SECRET' : 'MICROSOFT_CLIENT_SECRET',
    );

    if (!clientId || !clientSecret) {
      throw new InternalServerErrorException(
        `${isGmail ? 'Google' : 'Microsoft'} credentials not configured.`,
      );
    }

    const encryptionKey = getEncryptionKey(this.configService);
    const params: Record<string, string> = {
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: decrypt(account.refreshToken, encryptionKey),
      grant_type: 'refresh_token',
    };

    if (!isGmail) params.scope = MICROSOFT_OAUTH.SCOPES;

    const tokenUrl = isGmail
      ? GOOGLE_OAUTH.TOKEN_URL
      : `${MICROSOFT_OAUTH.TOKEN_BASE_URL}/${MICROSOFT_OAUTH.COMMON_TENANT}/oauth2/v2.0/token`;

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams(params),
    });

    if (!response.ok) {
      throw new ServiceUnavailableException(
        'Unable to refresh access token at the moment. Please try again.',
      );
    }

    const tokens = parseOAuthTokens(await response.json());
    Object.assign(account, {
      accessToken: encrypt(tokens.access_token, encryptionKey),
      refreshToken: tokens.refresh_token
        ? encrypt(tokens.refresh_token, encryptionKey)
        : account.refreshToken,
      accessTokenExpiresAt: new Date(
        Date.now() +
          (tokens.expires_in ||
            EMAIL_ACCOUNT_CONSTANTS.DEFAULT_TOKEN_EXPIRY_IN_SECONDS) *
            1000,
      ),
    });

    await this.emailAccountRepository.save(account);
    return tokens.access_token;
  }

  private getOAuthConfig(provider: EmailProvider) {
    const isGmail = provider === EmailProvider.GMAIL;
    const clientId = this.configService.get<string>(
      isGmail ? 'GOOGLE_CLIENT_ID' : 'MICROSOFT_CLIENT_ID',
    );
    const clientSecret = this.configService.get<string>(
      isGmail ? 'GOOGLE_CLIENT_SECRET' : 'MICROSOFT_CLIENT_SECRET',
    );

    if (!clientId || !clientSecret) {
      throw new InternalServerErrorException(
        `${isGmail ? 'Google' : 'Microsoft'} credentials not configured.`,
      );
    }

    const tokenUrl = isGmail
      ? GOOGLE_OAUTH.TOKEN_URL
      : `${MICROSOFT_OAUTH.TOKEN_BASE_URL}/${MICROSOFT_OAUTH.COMMON_TENANT}/oauth2/v2.0/token`;

    return { clientId, clientSecret, tokenUrl };
  }

  private getOAuthLoginUrl(provider: EmailProvider, state: string) {
    const isGmail = provider === EmailProvider.GMAIL;
    const clientId = this.configService.get<string>(
      isGmail ? 'GOOGLE_CLIENT_ID' : 'MICROSOFT_CLIENT_ID',
    );
    if (!clientId)
      throw new BadRequestException(
        `${isGmail ? 'Google' : 'Microsoft'} credentials not configured.`,
      );

    const params = new URLSearchParams({
      client_id: clientId,
      response_type: 'code',
      redirect_uri: this.getRedirectUri(provider),
      state,
      ...(isGmail
        ? {
            scope: GOOGLE_OAUTH.SCOPES,
            access_type: 'offline',
            prompt: 'consent',
          }
        : {
            response_mode: 'query',
            scope: MICROSOFT_OAUTH.SCOPES,
          }),
    });

    const authUrl = isGmail
      ? GOOGLE_OAUTH.AUTH_URL
      : `${MICROSOFT_OAUTH.AUTH_BASE_URL}/${MICROSOFT_OAUTH.COMMON_TENANT}/oauth2/v2.0/authorize`;

    return `${authUrl}?${params.toString()}`;
  }

  private getRedirectUri(provider: EmailProvider) {
    const appUrl = this.configService.get<string>('APP_URL') || 'https://rhinover.com';
    const redirectUriMap: Record<EmailProvider, string> = {
      [EmailProvider.GMAIL]:
        this.configService.get<string>('GOOGLE_REDIRECT_URI') ||
        `${appUrl}/api/email-accounts/auth/google/callback`,
      [EmailProvider.OUTLOOK]:
        this.configService.get<string>('MICROSOFT_REDIRECT_URI') ||
        `${appUrl}/api/email-accounts/auth/microsoft/callback`,
      [EmailProvider.SMTP]: '',
    };
    return redirectUriMap[provider];
  }

  private async verifySmtpConnection(params: RegisterSmtpAccountDto) {
    const password = params.smtp?.password || params.password;
    if (!password) {
      throw new BadRequestException('SMTP password is required.');
    }

    const secure =
      params.smtp.port === EMAIL_ACCOUNT_CONSTANTS.SMTP_PORT_SECURE;
    const transporter = nodemailer.createTransport({
      host: params.smtp.host,
      port: params.smtp.port,
      secure,
      requireTLS:
        !secure && params.smtp.port === EMAIL_ACCOUNT_CONSTANTS.SMTP_PORT_TLS,
      auth: {
        user: params.smtp?.username || params.email,
        pass: password,
      },
      tls: { rejectUnauthorized: !params.trustInvalidCertificate },
    });

    try {
      await transporter.verify();
    } catch (err: unknown) {
      throw new BadRequestException(
        `SMTP connection failed: ${errorMessage(err)}`,
      );
    } finally {
      transporter.close();
    }
  }

  private async verifyImapConnection(params: RegisterSmtpAccountDto) {
    const password = params.imap?.password || params.password;
    if (!password) {
      throw new BadRequestException('IMAP password is required.');
    }

    const imap = new ImapFlow({
      host: params.imap.host,
      port: params.imap.port,
      secure: params.imap.port === EMAIL_ACCOUNT_CONSTANTS.IMAP_PORT_SECURE,
      tls: { rejectUnauthorized: !params.trustInvalidCertificate },
      auth: {
        user: params.imap?.username || params.email,
        pass: password,
      },
      logger: false,
    });

    try {
      await imap.connect();
      await imap.logout();
    } catch (err: unknown) {
      throw new BadRequestException(
        `IMAP connection failed: ${errorMessage(err)}`,
      );
    } finally {
      imap.close();
    }
  }
}

function parseOAuthTokens(value: unknown): OAuthTokens {
  if (
    typeof value !== 'object' ||
    value === null ||
    !('access_token' in value) ||
    typeof value.access_token !== 'string'
  ) {
    throw new ServiceUnavailableException(
      'OAuth provider returned invalid tokens.',
    );
  }
  const tokens = value as Record<string, unknown>;
  return {
    access_token: tokens.access_token as string,
    ...(typeof tokens.refresh_token === 'string'
      ? { refresh_token: tokens.refresh_token }
      : {}),
    ...(typeof tokens.expires_in === 'number'
      ? { expires_in: tokens.expires_in }
      : {}),
  };
}

function parseOAuthProfile(value: unknown): OAuthProfile {
  if (typeof value !== 'object' || value === null) {
    throw new ServiceUnavailableException(
      'OAuth provider returned an invalid profile.',
    );
  }
  const profile = value as Record<string, unknown>;
  return {
    ...(typeof profile.email === 'string' ? { email: profile.email } : {}),
    ...(typeof profile.mail === 'string' ? { mail: profile.mail } : {}),
    ...(typeof profile.userPrincipalName === 'string'
      ? { userPrincipalName: profile.userPrincipalName }
      : {}),
    ...(typeof profile.name === 'string' ? { name: profile.name } : {}),
    ...(typeof profile.displayName === 'string'
      ? { displayName: profile.displayName }
      : {}),
  };
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Please check your settings.';
}
