import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

import { Auth } from '../../../common/enums/auth.enum';
import { SdkApiKeyStrategy } from './sdk-api-key.strategy';

@Injectable()
export class SdkApiKeyGuard implements CanActivate {
    constructor(
        private readonly cls: ClsService,
        private readonly sdkApiKeyStrategy: SdkApiKeyStrategy,
    ) { }

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest();
        const apiKey = request.headers['x-api-key'];
        const tenant = await this.sdkApiKeyStrategy.validate(apiKey);
        this.cls.set(Auth.SDK_TENANT, tenant);
        return true;
    }
}
