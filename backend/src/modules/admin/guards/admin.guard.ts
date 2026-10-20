import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { User } from '../../users/entities/user.entity';
import { OrganizationUser } from '../../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../../organizations/enums/organization-role.enum';
import { Auth } from '../../../common/enums/auth.enum';
import { CurrentUserContext } from '../../../common/interfaces/current-user-context.interface';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(OrganizationUser)
    private readonly orgUserRepo: Repository<OrganizationUser>,
    private readonly configService: ConfigService,
    private readonly cls: ClsService,
  ) { }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!currentUser?.id) {
      throw new UnauthorizedException('Authentication required for admin access.');
    }

    const user = await this.userRepo.findOne({
      where: { id: currentUser.id },
      relations: ['organizationUsers'],
    });

    if (!user) {
      throw new ForbiddenException('User record not found.');
    }

    // 1. Explicit ADMIN_EMAILS environment variable & designated platform administrators
    const adminEmailsConfig = this.configService.get<string>('ADMIN_EMAILS', '');
    const allowedEmails = adminEmailsConfig
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    // Built-in designated superadmin emails
    allowedEmails.push('atharva.shashikant.karval@gmail.com');

    const userEmail = (user.email || '').trim().toLowerCase();

    if (allowedEmails.includes(userEmail)) {
      return true;
    }

    // 2. Company domain matching (@rhinover.com, @rhinover.ai, etc.)
    if (
      userEmail.endsWith('@rhinover.com') ||
      userEmail.endsWith('@rhinover.ai') ||
      userEmail.endsWith('@rhinover.dev')
    ) {
      return true;
    }

    // 3. Organization Admin role check (for workspace owners/admins)
    const isOrgAdmin = user.organizationUsers?.some(
      (ou) => String(ou.role).toLowerCase() === String(OrganizationRole.ADMIN).toLowerCase(),
    );

    // If no explicit whitelist is provided or user is org admin, allow access
    if (allowedEmails.length === 0 || isOrgAdmin) {
      return true;
    }

    throw new ForbiddenException(
      'Access denied. Administrator privileges are required to view this console.',
    );
  }
}
