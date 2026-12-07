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
import { Auth } from '../../../common/enums/auth.enum';
import { CurrentUserContext } from '../../../common/interfaces/current-user-context.interface';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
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
    });

    if (!user) {
      throw new ForbiddenException('User record not found.');
    }

    // Platform administration is separate from workspace-level administration.
    const adminEmailsConfig = this.configService.get<string>('ADMIN_EMAILS', '');
    const allowedEmails = adminEmailsConfig
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    const userEmail = (user.email || '').trim().toLowerCase();

    if (allowedEmails.includes(userEmail)) {
      return true;
    }

    throw new ForbiddenException(
      'Access denied. Platform administrator privileges are required to view this console.',
    );
  }
}
