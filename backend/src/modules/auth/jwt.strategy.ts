import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private configService: ConfigService,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') || '',
    });
  }

  async validate(payload: { id: number; organizationId?: number }) {
    if (!Number.isInteger(payload.id)) {
      throw new UnauthorizedException('Invalid authentication token.');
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
    return { id: payload.id, organizationId: payload.organizationId || -1 };
  }
}
