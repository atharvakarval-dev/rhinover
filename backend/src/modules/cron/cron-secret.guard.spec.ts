import {
  ExecutionContext,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CronSecretGuard } from './cron-secret.guard';

function createContext(
  headers: Record<string, string | string[] | undefined>,
): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ headers }),
    }),
  } as unknown as ExecutionContext;
}

describe('CronSecretGuard', () => {
  const createGuard = (secret?: string) => {
    const configService = {
      get: jest.fn((key: string) =>
        key === 'CRON_SECRET' ? secret : undefined,
      ),
    } as unknown as ConfigService;
    return new CronSecretGuard(configService);
  };

  it('throws ServiceUnavailableException when CRON_SECRET is unset or empty', () => {
    expect(() =>
      createGuard(undefined).canActivate(createContext({})),
    ).toThrow(ServiceUnavailableException);

    expect(() =>
      createGuard('   ').canActivate(createContext({ 'x-cron-secret': 'abc' })),
    ).toThrow(ServiceUnavailableException);
  });

  it('allows request with matching x-cron-secret header', () => {
    const guard = createGuard('super-secret-value');
    expect(
      guard.canActivate(createContext({ 'x-cron-secret': 'super-secret-value' })),
    ).toBe(true);
  });

  it('allows request with matching Authorization Bearer header', () => {
    const guard = createGuard('super-secret-value');
    expect(
      guard.canActivate(
        createContext({ authorization: 'Bearer super-secret-value' }),
      ),
    ).toBe(true);
  });

  it('throws UnauthorizedException when header is missing or mismatched', () => {
    const guard = createGuard('super-secret-value');

    expect(() => guard.canActivate(createContext({}))).toThrow(
      UnauthorizedException,
    );

    expect(() =>
      guard.canActivate(createContext({ 'x-cron-secret': 'wrong-secret' })),
    ).toThrow(UnauthorizedException);

    expect(() =>
      guard.canActivate(
        createContext({ authorization: 'Bearer super-secret-val' }),
      ),
    ).toThrow(UnauthorizedException);
  });
});
