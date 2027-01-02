import { Injectable, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(
    private readonly cls: ClsService,
    private readonly reflector: Reflector,
  ) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }

  handleRequest<TUser = CurrentUserContext>(
    err: unknown,
    user: unknown,
    info: unknown,
    context: ExecutionContext,
  ): TUser {
    if (isCurrentUserContext(user)) {
      this.cls.set(Auth.CURRENT_USER, {
        id: user.id,
        organizationId: user.organizationId,
        authVersion: user.authVersion,
      });
    }
    return super.handleRequest(err, user, info, context);
  }
}

function isCurrentUserContext(value: unknown): value is CurrentUserContext {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    typeof value.id === 'number' &&
    'organizationId' in value &&
    typeof value.organizationId === 'number'
  );
}
