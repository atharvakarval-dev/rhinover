import {
  Injectable,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ClsService } from 'nestjs-cls';
import { BillingService } from '../billing.service';
import { Auth } from '../../../common/enums/auth.enum';
import { CurrentUserContext } from '../../../common/interfaces/current-user-context.interface';
import { IS_PUBLIC_KEY } from '../../../common/decorators/public.decorator';

@Injectable()
export class SubscriptionActiveGuard implements CanActivate {
  constructor(
    private readonly billingService: BillingService,
    private readonly cls: ClsService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const url = request.url || '';

    // Allow billing endpoints, auth endpoints, users profile, and user org info so users can renew
    if (
      url.includes('/billing') ||
      url.includes('/auth') ||
      url.includes('/organizations') ||
      url.includes('/users') ||
      url.includes('/admin')
    ) {
      return true;
    }

    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!currentUser || !currentUser.organizationId) {
      return true;
    }

    const subData = await this.billingService.getSubscription(
      currentUser.organizationId,
    );

    // Option B: Hard lock after the 3-day grace period has elapsed
    if (subData.isHardLocked) {
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          error: 'Payment Required',
          message:
            'Your organization subscription has expired and the 3-day grace period has elapsed. Please renew via YOUPI UPI to restore workspace access.',
          expiredAt: subData.subscription.endDate,
          renewUrl: '/settings/billing',
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }

    return true;
  }
}
