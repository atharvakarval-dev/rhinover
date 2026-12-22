import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class CronSecretGuard implements CanActivate {
  constructor(private readonly configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean {
    const expected = this.configService.get<string>('CRON_SECRET')?.trim();
    if (!expected) {
      throw new ServiceUnavailableException('CRON_SECRET is not configured');
    }

    const request = context.switchToHttp().getRequest<{
      headers?: Record<string, string | string[] | undefined>;
    }>();
    const headers = request.headers ?? {};

    const rawHeader = headers['x-cron-secret'];
    let provided = Array.isArray(rawHeader) ? rawHeader[0] : rawHeader;

    if (!provided) {
      const rawAuth = headers['authorization'];
      const authHeader = Array.isArray(rawAuth) ? rawAuth[0] : rawAuth;
      if (authHeader && authHeader.toLowerCase().startsWith('bearer ')) {
        provided = authHeader.slice(7).trim();
      }
    } else {
      provided = provided.trim();
    }

    if (!provided) {
      throw new UnauthorizedException('Invalid cron secret');
    }

    const providedBuf = Buffer.from(provided, 'utf8');
    const expectedBuf = Buffer.from(expected, 'utf8');

    if (
      providedBuf.length !== expectedBuf.length ||
      !crypto.timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException('Invalid cron secret');
    }

    return true;
  }
}
