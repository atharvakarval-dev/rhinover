import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import { EmailService } from './email.service';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

function makeConfig(values: Record<string, string | undefined>): ConfigService {
  return {
    get: jest.fn((key: string) => values[key]),
  } as unknown as ConfigService;
}

describe('EmailService', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.clearAllMocks();
  });

  it('sends email via Resend when RESEND_API_KEY is configured', async () => {
    const mockFetch = jest.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'email_123' }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    const service = new EmailService(
      makeConfig({
        RESEND_API_KEY: 're_test_key',
        EMAIL_FROM_NAME: 'Rhinover',
        EMAIL_FROM_EMAIL: 'noreply@rhinover.com',
      }),
    );

    const res = await service.sendEmail('user@example.com', 'Hi', '<p>Hello</p>');
    expect(res).toEqual({ id: 'email_123' });
    expect(mockFetch).toHaveBeenCalledWith('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer re_test_key',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Rhinover <noreply@rhinover.com>',
        to: ['user@example.com'],
        subject: 'Hi',
        html: '<p>Hello</p>',
      }),
    });
  });

  it('returns error object without throwing when Resend returns non-OK', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: false,
      status: 403,
      text: async () => 'Forbidden',
    }) as unknown as typeof fetch;

    const service = new EmailService(
      makeConfig({
        EMAIL_PROVIDER: 'resend',
        RESEND_API_KEY: 're_bad_key',
        EMAIL_FROM_EMAIL: 'noreply@rhinover.com',
      }),
    );

    const res = await service.sendEmail('user@example.com', 'Hi', '<p>Hello</p>');
    expect(res).toEqual({ error: 'Resend API error (403): Forbidden' });
  });

  it('sends email via SMTP nodemailer when SMTP_HOST is configured', async () => {
    const sendMail = jest.fn().mockResolvedValue({ messageId: 'smtp_1' });
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail });

    const service = new EmailService(
      makeConfig({
        SMTP_HOST: 'smtp.example.com',
        SMTP_PORT: '587',
        SMTP_USER: 'user',
        SMTP_PASS: 'pass',
        EMAIL_FROM_NAME: 'Rhinover',
        EMAIL_FROM_EMAIL: 'noreply@rhinover.com',
      }),
    );

    const res = await service.sendEmail('user@example.com', 'Hi', '<p>Hello</p>');
    expect(res).toEqual({ messageId: 'smtp_1' });
    expect(nodemailer.createTransport).toHaveBeenCalledWith({
      host: 'smtp.example.com',
      port: 587,
      secure: false,
      connectionTimeout: 10_000,
      greetingTimeout: 10_000,
      socketTimeout: 15_000,
      auth: { user: 'user', pass: 'pass' },
    });
    expect(sendMail).toHaveBeenCalledWith({
      from: 'Rhinover <noreply@rhinover.com>',
      to: 'user@example.com',
      subject: 'Hi',
      html: '<p>Hello</p>',
    });
  });

  it('uses TLS port 465 for the explicitly selected SMTP provider', async () => {
    const sendMail = jest.fn().mockResolvedValue({ accepted: ['user@example.com'] });
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail });
    const service = new EmailService(makeConfig({
      EMAIL_PROVIDER: 'smtp',
      SMTP_HOST: 'smtpout.secureserver.net',
      SMTP_PORT: '465',
      SMTP_SECURE: 'true',
      SMTP_USER: 'support@example.test',
      SMTP_PASS: 'test-only',
      EMAIL_FROM_EMAIL: 'support@example.test',
      EMAIL_FROM_NAME: 'Rhinover',
      RESEND_API_KEY: 'unused',
    }));
    await service.sendEmail('user@example.com', 'Reset code', '<p>Test</p>');
    expect(nodemailer.createTransport).toHaveBeenCalledWith(expect.objectContaining({
      host: 'smtpout.secureserver.net', port: 465, secure: true,
      auth: { user: 'support@example.test', pass: 'test-only' },
    }));
  });

  it('returns error object without throwing when SMTP throws', async () => {
    const sendMail = jest.fn().mockRejectedValue(new Error('SMTP timeout'));
    (nodemailer.createTransport as jest.Mock).mockReturnValue({ sendMail });

    const service = new EmailService(
      makeConfig({
        EMAIL_PROVIDER: 'smtp',
        SMTP_HOST: 'smtp.example.com',
        EMAIL_FROM_EMAIL: 'noreply@rhinover.com',
      }),
    );

    const res = await service.sendEmail('user@example.com', 'Hi', '<p>Hello</p>');
    expect(res).toEqual({ error: 'SMTP timeout' });
  });
});
