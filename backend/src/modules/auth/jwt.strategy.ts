import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    @InjectRepository(User) private readonly userRepository: Repository<User>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || '',
    });
  }

  async validate(payload: { id: number; organizationId?: number; authVersion?: number }) {
    if (!Number.isInteger(payload.id)) {
      throw new UnauthorizedException('Invalid authentication token.');
    }

    const user = await this.userRepository.findOne({
      where: { id: payload.id },
      select: ['id', 'isActive', 'authVersion'],
    });
    if (!user?.isActive || (payload.authVersion ?? 0) !== user.authVersion) {
      throw new UnauthorizedException('Your session has expired. Please sign in again.');
    }

    if (payload.organizationId) {
      const membership = await this.organizationUserRepository.findOne({
        where: { userId: payload.id, organizationId: payload.organizationId },
        select: ['userId'],
      });
      if (!membership)
        throw new UnauthorizedException(
          'Organization membership is no longer active.',
        );
    }
    return { id: payload.id, organizationId: payload.organizationId || -1, authVersion: user.authVersion };
  }
}
