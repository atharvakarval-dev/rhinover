import { Injectable, ExecutionContext, ForbiddenException, RequestMethod } from '@nestjs/common';
import { PATH_METADATA, METHOD_METADATA } from '@nestjs/common/constants';
import { customRoleAllows } from '../roles/role-policy';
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

  async canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }
    const allowed = await super.canActivate(context);
    const user = context.switchToHttp().getRequest().user;
    if (user?.isCustom) {
      const controller = this.reflector.get<string>(PATH_METADATA, context.getClass());
      const path = this.reflector.get<string>(PATH_METADATA, context.getHandler());
      const method = this.reflector.get<RequestMethod>(METHOD_METADATA, context.getHandler());
      if (typeof controller !== 'string' || typeof path !== 'string' || method === undefined ||
        !customRoleAllows(user.roleAccess, controller.replace(/^\/|\/$/g, ''), RequestMethod[method], path.replace(/^\/|\/$/g, ''))) {
        throw new ForbiddenException('Your workspace role does not allow this action.');
      }
    }
    return allowed === true;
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
