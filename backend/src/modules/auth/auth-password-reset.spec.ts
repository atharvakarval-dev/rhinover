import { AuthService } from './auth.service';
import { User } from '../users/entities/user.entity';
import { UserOtp } from './entities/user-otp.entity';
import { OtpType } from './enums/otp-type.enum';
import { JwtStrategy } from './jwt.strategy';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { validate } from 'class-validator';

jest.mock('bcrypt', () => ({
  hash: jest.fn(async (value: string) => '$2-test-' + value),
  compare: jest.fn(async (value: string, hash: string) => hash === '$2-test-' + value),
}));

describe('Password recovery', () => {
  let service: AuthService;
  let user: any;
  let users: any;
  let otps: any;
  let email: any;
  let codeRecord: any;

  beforeEach(() => {
    user = { id: 42, email: 'customer@example.test', isActive: true, password: 'old-hash', authVersion: 0 };
    codeRecord = {
      id: 7, otpCode: '$2-test-123456', expiresAt: new Date(Date.now() + 300_000),
      failedAttempts: 0, isUsed: false,
    };
    users = { findOne: jest.fn().mockResolvedValue(user), save: jest.fn().mockResolvedValue(user) };
    otps = {
      find: jest.fn().mockResolvedValue([]),
      findOne: jest.fn().mockResolvedValue(codeRecord),
      create: jest.fn((value) => value),
      save: jest.fn(async (value) => ({ ...value, id: 7 })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
    };
    email = { sendEmail: jest.fn().mockResolvedValue({ messageId: 'accepted' }) };
    const manager = { getRepository: (entity: any) => entity === User ? users : entity === UserOtp ? otps : undefined };
    const ds = { transaction: jest.fn(async (callback: any) => callback(manager)) };
    service = new AuthService(ds as any, {} as any, {} as any, email, users, otps, {} as any);
    jest.spyOn(service, 'generateOtp').mockReturnValue(123456);
  });

  const request = { email: 'customer@example.test' };
  const reset = { ...request, otpCode: '123456', newPassword: 'NewPassword123' };

  it('sends the code through the configured transactional mailer and stores only its hash', async () => {
    await service.forgotPassword(request);
    expect(otps.create).toHaveBeenCalledWith(expect.objectContaining({
      otpCode: '$2-test-123456', type: OtpType.FORGOT_PASSWORD, failedAttempts: 0,
    }));
    expect(email.sendEmail).toHaveBeenCalledWith(request.email, expect.any(String), expect.stringContaining('123456'));
    expect(otps.update).toHaveBeenCalledWith(expect.objectContaining({ isUsed: false }), { isUsed: true });
  });

  it('does not expose whether an email has an account', async () => {
    const known = await service.forgotPassword(request);
    email.sendEmail.mockClear();
    users.findOne.mockResolvedValue(null);
    const unknown = await service.forgotPassword({ email: 'other@example.test' });
    expect(unknown).toEqual(known);
    expect(email.sendEmail).not.toHaveBeenCalled();
  });

  it('rate limits resend across forgot and resend endpoints', async () => {
    otps.find.mockResolvedValue([{ createdAt: new Date() }]);
    await service.resendOtp({ ...request, type: OtpType.FORGOT_PASSWORD });
    expect(email.sendEmail).not.toHaveBeenCalled();
    expect(otps.create).not.toHaveBeenCalled();
  });

  it('limits requests to five per hour', async () => {
    otps.find.mockResolvedValue(Array.from({ length: 5 }, () => ({ createdAt: new Date(Date.now() - 600_000) })));
    await service.forgotPassword(request);
    expect(email.sendEmail).not.toHaveBeenCalled();
  });

  it('invalidates the code if SMTP delivery fails', async () => {
    email.sendEmail.mockResolvedValue({ error: 'connection failed' });
    const response = await service.forgotPassword(request);
    expect(response.message).toMatch(/If an account exists/);
    expect(otps.update).toHaveBeenCalledWith({ id: 7 }, { isUsed: true });
  });

  it('changes the password, revokes old sessions and consumes reset codes', async () => {
    await service.resetPassword(reset);
    expect(user.password).toBe('$2-test-NewPassword123');
    expect(user.authVersion).toBe(1);
    expect(users.save).toHaveBeenCalledWith(user);
    expect(otps.update).toHaveBeenCalledWith(expect.objectContaining({ isUsed: false }), { isUsed: true });
    otps.findOne.mockResolvedValue(null);
    await expect(service.resetPassword(reset)).rejects.toThrow('Invalid or expired code');
  });

  it('persists wrong-code attempts and locks at five', async () => {
    codeRecord.failedAttempts = 4;
    await expect(service.resetPassword({ ...reset, otpCode: '999999' })).rejects.toThrow('Invalid or expired code');
    expect(otps.save).toHaveBeenCalledWith(expect.objectContaining({ failedAttempts: 5, isUsed: true }));
    expect(users.save).not.toHaveBeenCalled();
  });

  it('rejects expired and legacy plaintext codes', async () => {
    codeRecord.expiresAt = new Date(Date.now() - 1);
    await expect(service.resetPassword(reset)).rejects.toThrow('Invalid or expired code');
    codeRecord.expiresAt = new Date(Date.now() + 30_000);
    codeRecord.otpCode = '123456';
    await expect(service.resetPassword(reset)).rejects.toThrow('Invalid or expired code');
    expect(users.save).not.toHaveBeenCalled();
  });

  it('rejects a non-numeric code and too-short or overlong passwords', async () => {
    for (const input of [
      { ...reset, otpCode: 'abcdef' }, { ...reset, newPassword: 'short' },
      { ...reset, newPassword: 'a'.repeat(73) },
    ]) expect(await validate(Object.assign(new ResetPasswordDto(), input))).not.toHaveLength(0);
    expect(await validate(Object.assign(new ResetPasswordDto(), reset))).toHaveLength(0);
  });

  it('rejects JWTs issued before a reset, allowing the new session version', async () => {
    user.authVersion = 1;
    const strategy = new JwtStrategy({ get: () => 'test-signing-secret' } as any, {} as any, users);
    await expect(strategy.validate({ id: 42 })).rejects.toThrow('session has expired');
    await expect(strategy.validate({ id: 42, authVersion: 1 })).resolves.toMatchObject({ id: 42, authVersion: 1 });
  });
});
