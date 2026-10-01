import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ClsService } from 'nestjs-cls';

import { Auth } from '../../../common/enums/auth.enum';
import { SdkApiKeyStrategy } from './sdk-api-key.strategy';

@Injectable()
export class SdkApiKeyGuard implements CanActivate {
  constructor(
    private readonly cls: ClsService,
    private readonly sdkApiKeyStrategy: SdkApiKeyStrategy,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const keyHeader = request.headers['x-api-key'];
    const apiKey = Array.isArray(keyHeader) ? keyHeader[0] : keyHeader;
    if (!apiKey) throw new UnauthorizedException('API key is required.');
    const tenant = await this.sdkApiKeyStrategy.validate(apiKey);
    this.cls.set(Auth.SDK_TENANT, tenant);
    return true;
  }
}
