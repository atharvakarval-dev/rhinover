import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';
import * as nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { getSesClient } from '../../config/aws-ses.config';

export type EmailProvider = 'resend' | 'smtp' | 'ses';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private readonly provider: EmailProvider;
  private readonly senderEmail: string;
  private readonly senderName: string;
  private sesClient?: SESClient;
  private smtpTransporter?: Transporter;

  constructor(private readonly configService: ConfigService) {
    const configured = configService
      .get<string>('EMAIL_PROVIDER')
      ?.trim()
      .toLowerCase();

    if (
      configured === 'resend' ||
      configured === 'smtp' ||
      configured === 'ses'
    ) {
      this.provider = configured;
    } else if (configService.get<string>('RESEND_API_KEY')?.trim()) {
      this.provider = 'resend';
    } else if (configService.get<string>('SMTP_HOST')?.trim()) {
      this.provider = 'smtp';
    } else {
      this.provider = 'ses';
    }

    this.senderEmail =
      configService.get<string>('EMAIL_FROM_EMAIL') ||
      configService.get<string>('SMTP_FROM_EMAIL') ||
      configService.get<string>('AWS_SES_FROM_EMAIL') ||
      '';
    this.senderName =
      configService.get<string>('EMAIL_FROM_NAME') ||
      configService.get<string>('SMTP_FROM_NAME') ||
      configService.get<string>('AWS_SES_FROM_NAME') ||
      'Rhinover';

    this.logger.log(
      `Email service initialized (provider=${this.provider}) with sender: ${this.senderName} <${this.senderEmail}>`,
    );
  }

  private getFromHeader(): string {
    return `${this.senderName} <${this.senderEmail}>`;
  }

  private getSesClientInstance(): SESClient {
    if (!this.sesClient) {
      this.sesClient = getSesClient(this.configService);
    }
    return this.sesClient;
  }

  private getSmtpTransporter(): Transporter {
    if (!this.smtpTransporter) {
      const host = this.configService.get<string>('SMTP_HOST')?.trim() || '';
      const port = parseInt(
        this.configService.get<string>('SMTP_PORT') || '587',
        10,
      );
      const secureEnv = this.configService.get<string>('SMTP_SECURE')?.trim();
      const secure = secureEnv === 'true' || port === 465;
      const user = this.configService.get<string>('SMTP_USER')?.trim();
      const pass = this.configService.get<string>('SMTP_PASS');

      this.smtpTransporter = nodemailer.createTransport({
        host,
        port,
        secure,
        connectionTimeout: 10_000,
        greetingTimeout: 10_000,
        socketTimeout: 15_000,
        auth: user && pass ? { user, pass } : undefined,
      });
    }
    return this.smtpTransporter;
  }

  async sendEmail(to: string, subject: string, body: string) {
    const from = this.getFromHeader();
    this.logger.log(
      `Sending email via ${this.provider} to ${to} from ${from}`,
    );

    try {
      if (this.provider === 'resend') {
        const apiKey =
          this.configService.get<string>('RESEND_API_KEY')?.trim() || '';
        const response = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            from,
            to: [to],
            subject,
            html: body,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          this.logger.error(
            `Resend API error (${response.status}) sending email to ${to}: ${text}`,
          );
          return { error: `Resend API error (${response.status}): ${text}` };
        }

        const result = await response.json();
        this.logger.log(`Email sent successfully via Resend to ${to}`);
        return result;
      }

      if (this.provider === 'smtp') {
        const result = await this.getSmtpTransporter().sendMail({
          from,
          to,
          subject,
          html: body,
        });
        if (Array.isArray(result.accepted) && result.accepted.length === 0) {
          return { error: 'SMTP server did not accept the recipient' };
        }
        this.logger.log(`Email sent successfully via SMTP to ${to}`);
        return result;
      }

      const command = new SendEmailCommand({
        Destination: { ToAddresses: [to] },
        Message: {
          Body: {
            Html: { Charset: 'UTF-8', Data: body },
          },
          Subject: { Charset: 'UTF-8', Data: subject },
        },
        Source: from,
      });
      const result = await this.getSesClientInstance().send(command);
      this.logger.log(`Email sent successfully via SES to ${to}`);
      return result;
    } catch (error) {
      this.logger.error(`Error sending email to ${to}:`, error);
      // Don't throw - let the calling function handle it gracefully
      return { error: error instanceof Error ? error.message : String(error) };
    }
  }
}
