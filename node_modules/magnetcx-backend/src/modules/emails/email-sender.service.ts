import { Injectable, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { google } from 'googleapis';
import * as nodemailer from 'nodemailer';
import { EmailAccountService } from './email-account.service';
import { EmailAccount } from './entities/email-account.entity';
import { SendEmailDto } from './dto/send-email.dto';
import { EmailAttachmentDto } from './dto/base-email.dto';
import { MicrosoftMessagePayloadDto } from './dto/microsoft-message-payload.dto';
import { EmailProvider } from './enums/email-provider.enum';
import { EMAIL_ACCOUNT_CONSTANTS } from './constants/email-account.constant';
import { decrypt, encrypt, getEncryptionKey } from 'src/common/utils/encryption.util';
import { randomUUID } from 'crypto';

@Injectable()
export class EmailSenderService {
    constructor(
        private readonly accountService: EmailAccountService,
        private readonly configService: ConfigService,
    ) { }

    async send(emailAccount: EmailAccount, params: SendEmailDto, attachments: EmailAttachmentDto[], references: string[] = []): Promise<string> {
        const fromName = params.fromName || emailAccount.name || emailAccount.email;
        const emailParams = { ...params, fromName };

        if (emailAccount.provider === EmailProvider.SMTP) {
            return this.sendViaSMTP(emailAccount, emailParams, attachments, references);
        }

        try {
            return await this.sendViaOAuth(emailAccount, emailParams, attachments, references);
        } catch (error) {
            const code = error?.code || error?.$metadata?.httpStatusCode || error?.statusCode;
            const isAuthError = error instanceof UnauthorizedException || code === 401;

            if (!isAuthError) throw error;

            const encryptionKey = getEncryptionKey(this.configService);
            const newToken = await this.accountService.getValidToken(emailAccount);
            emailAccount.accessToken = encrypt(newToken, encryptionKey);
            return this.sendViaOAuth(emailAccount, emailParams, attachments, references);
        }
    }

    private sendViaOAuth(account: EmailAccount, params: SendEmailDto, attachments: EmailAttachmentDto[], references: string[]): Promise<string> {
        return account.provider === EmailProvider.GMAIL
            ? this.sendViaGmail(account, params, attachments, references)
            : this.sendViaMicrosoft(account, params, attachments, references);
    }

    private async sendViaGmail(account: EmailAccount, params: SendEmailDto, attachments: EmailAttachmentDto[], references: string[]): Promise<string> {
        const client = await this.accountService.getGoogleClient(account);
        const gmail = google.gmail({ version: 'v1', auth: client });

        const transporter = nodemailer.createTransport({
            streamTransport: true,
            buffer: true,
            newline: 'unix',
        });

        const info = await transporter.sendMail({
            from: {
                name: this.sanitizeHeader(params.fromName || ''),
                address: account.email
            },
            to: this.toArray(params.to),
            cc: params.cc?.length ? this.toArray(params.cc) : undefined,
            bcc: params.bcc?.length ? this.toArray(params.bcc) : undefined,
            subject: this.sanitizeHeader(params.subject || ''),
            html: params.body,
            references: references.length ? references : undefined,
            attachments: attachments.map(attachment => ({
                filename: attachment.filename,
                content: Buffer.from(attachment.content, 'base64'),
                contentType: attachment.contentType || 'application/octet-stream',
            })),
        });

        const rawMessage = info.message as Buffer;
        const encodedMessage = rawMessage.toString('base64url');

        try {
            const response = await gmail.users.messages.send({
                userId: 'me',
                requestBody: { raw: encodedMessage },
            });
            const gmailId = response.data.id ?? '';
            if (!gmailId) return '';

            const sentMessage = await gmail.users.messages.get({
                userId: 'me',
                id: gmailId,
                format: 'metadata',
                metadataHeaders: ['Message-ID'],
            });
            const headers = sentMessage.data.payload?.headers || [];
            const messageIdHeader = headers.find(header => header.name?.toLowerCase() === 'message-id');
            return messageIdHeader?.value || gmailId;
        } catch (error) {
            if (error?.code === 401 || error?.status === 401 || error?.response?.status === 401) {
                throw new UnauthorizedException('Authentication failed with Gmail.');
            }
            throw new ServiceUnavailableException('Unable to send email via Gmail at the moment. Please try again.');
        }
    }

    private async sendViaMicrosoft(account: EmailAccount, params: SendEmailDto, attachments: EmailAttachmentDto[], references: string[]): Promise<string> {
        const token = await this.accountService.getValidToken(account);
        const trackingTag = `magnet-${Date.now()}-${randomUUID()}`;
        const { message } = this.buildMicrosoftPayload(params, attachments, trackingTag, references);

        const createResponse = await this.fetchWithTimeout('https://graph.microsoft.com/v1.0/me/messages', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(message),
        });

        const draftData = await createResponse.json();

        if (!draftData?.id) {
            throw new ServiceUnavailableException('Failed to create draft message.');
        }

        await this.fetchWithTimeout(`https://graph.microsoft.com/v1.0/me/messages/${draftData.id}/send`, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });

        return draftData.internetMessageId || `synthetic-${trackingTag}@magnetcx.com`;
    }

    private async fetchWithTimeout(url: string, options: RequestInit): Promise<Response> {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), EMAIL_ACCOUNT_CONSTANTS.MICROSOFT_GRAPH_TIMEOUT_MS);

        try {
            const response = await fetch(url, {
                ...options,
                signal: controller.signal,
            });

            if (!response.ok) {
                if (response.status === 401) {
                    throw new UnauthorizedException('Authentication failed with Microsoft.');
                }
                if (response.status === 429 || response.status === 503) {
                    throw new ServiceUnavailableException('Microsoft Graph is temporarily unavailable. Please try again.');
                }
                throw new ServiceUnavailableException('Unable to send email via Microsoft at the moment. Please try again.');
            }

            return response;
        } catch (error) {
            if (error?.name === 'AbortError') {
                throw new ServiceUnavailableException('Microsoft Graph request timed out. Please try again.');
            }
            throw error;
        } finally {
            clearTimeout(timeoutId);
        }
    }

    private async sendViaSMTP(emailAccount: EmailAccount, params: SendEmailDto, attachments: EmailAttachmentDto[], references: string[]): Promise<string> {
        const transporter = this.createSmtpTransporter(emailAccount);
        const fromName = this.sanitizeHeader(params.fromName || emailAccount.name || emailAccount.email);

        const mailOptions: nodemailer.SendMailOptions = {
            from: { name: this.sanitizeHeader(fromName), address: emailAccount.email },
            to: params.to.join(', '),
            cc: params.cc?.length ? params.cc.join(', ') : undefined,
            bcc: params.bcc?.length ? params.bcc.join(', ') : undefined,
            subject: this.sanitizeHeader(params.subject || ''),
            html: params.body,
            attachments: attachments.map(attachment => ({
                filename: attachment.filename,
                content: Buffer.from(attachment.content, 'base64'),
                contentType: attachment.contentType,
            })),
            ...(references.length && { references: references.join(' ') }),
        };

        try {
            const info = await transporter.sendMail(mailOptions);
            return info.messageId || '';
        } catch (error) {
            throw new ServiceUnavailableException('Unable to send email via SMTP at the moment. Please try again.');
        } finally {
            transporter.close();
        }
    }

    private buildMicrosoftPayload(params: SendEmailDto, attachments: EmailAttachmentDto[], trackingTag: string, references: string[]): MicrosoftMessagePayloadDto {
        const singleValueExtendedProperties = references.length
            ? [{ id: 'String 0x1039', value: references.join(' ') }]
            : undefined;

        return {
            message: {
                subject: this.sanitizeHeader(params.subject || ''),
                body: { contentType: 'HTML', content: params.body },
                toRecipients: this.toArray(params.to).map(address => ({ emailAddress: { address } })),
                ccRecipients: this.toArray(params.cc).map(address => ({ emailAddress: { address } })),
                bccRecipients: this.toArray(params.bcc).map(address => ({ emailAddress: { address } })),
                internetMessageHeaders: [
                    { name: 'X-MagnetCX-Tracking', value: trackingTag },
                ],
                attachments: attachments.map(attachment => ({
                    '@odata.type': '#microsoft.graph.fileAttachment',
                    name: attachment.filename,
                    contentBytes: Buffer.isBuffer(attachment.content) ? attachment.content.toString('base64') : attachment.content,
                    contentType: attachment.contentType || 'application/octet-stream',
                })),
                ...(singleValueExtendedProperties && { singleValueExtendedProperties }),
            },
            saveToSentItems: true,
        };
    }

    private createSmtpTransporter(account: EmailAccount): nodemailer.Transporter {
        const encryptionKey = getEncryptionKey(this.configService);
        const secure = account.smtpPort === EMAIL_ACCOUNT_CONSTANTS.SMTP_PORT_SECURE;

        return nodemailer.createTransport({
            host: account.smtpHost,
            port: account.smtpPort,
            secure,
            requireTLS: !secure && account.smtpPort === EMAIL_ACCOUNT_CONSTANTS.SMTP_PORT_TLS,
            auth: {
                user: account.smtpUsername,
                pass: decrypt(account.smtpPassword, encryptionKey),
            },
            tls: {
                minVersion: 'TLSv1.2',
                rejectUnauthorized: !account.trustInvalidCertificate,
            },
            connectionTimeout: 10000,
            greetingTimeout: 5000,
            socketTimeout: 30000,
        });
    }

    private sanitizeHeader(value: string): string {
        return value.replace(/[\r\n]+/g, ' ').trim();
    }

    private toArray(value: string | string[] | undefined): string[] {
        return Array.isArray(value) ? value : value ? [value] : [];
    }
}