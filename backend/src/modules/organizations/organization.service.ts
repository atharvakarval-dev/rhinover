import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Organization } from './entities/organization.entity';
import { OrganizationUser } from './entities/organization-user.entity';
import { CreateOrganizationDto } from './dto/create-organization.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { OrganizationRole } from './enums/organization-role.enum';
import { OrganizationUserService } from './organization-user.service';
import { AuthService } from '../auth/auth.service';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { DEFAULT_PIPELINE } from '../pipelines/constants/default-pipeline.constant';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private organizationRepository: Repository<Organization>,
    @InjectRepository(OrganizationUser)
    private organizationUserRepository: Repository<OrganizationUser>,
    private readonly cls: ClsService,
    private organizationUserService: OrganizationUserService,
    private authService: AuthService,
  ) {}

  async create(orgParams: CreateOrganizationDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const defaultOrg =
      await this.organizationUserService.getDefaultOrganization(currentUser.id);
    const org = this.organizationRepository.create({
      ...orgParams,
      organizationUsers: [
        {
          userId: currentUser.id,
          role: OrganizationRole.ADMIN,
          isDefault: !defaultOrg,
        },
      ],
      pipelines: [
        {
          name: DEFAULT_PIPELINE.NAME,
          stages: [...DEFAULT_PIPELINE.STAGES],
        },
      ],
    });
    await this.organizationRepository.save(org);

    const { token } = await this.authService.switchOrganization(org.id);

    return {
      token,
      message: 'Organization has been created successfully.',
    };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (currentUser.organizationId !== id) {
      throw new ForbiddenException(
        'You can only access your current organization.',
      );
    }
    const org = await this.organizationRepository.findOne({ where: { id } });
    if (!org) throw new NotFoundException('Organization not found.');
    return org;
  }

  async update(id: number, orgParams: UpdateOrganizationDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertOrganizationAdmin(currentUser.id, id);
    const org = await this.findOne(id);
    Object.assign(org, orgParams);
    await this.organizationRepository.save(org);
    return { message: 'Organization has been updated successfully.' };
  }

  private async assertOrganizationAdmin(
    userId: number,
    organizationId: number,
  ) {
    const membership = await this.organizationUserRepository.findOne({
      where: { userId, organizationId },
    });
    if (
      !membership ||
      String(membership.role) !== String(OrganizationRole.ADMIN)
    ) {
      throw new ForbiddenException(
        'Organization administrator permission is required.',
      );
    }
  }

  async getOrganizationsByUserId(userId?: number) {
    if (!userId) return [];
    const organizationUsers = await this.organizationUserRepository.find({
      where: { userId },
      relations: ['organization'],
    });
    return (organizationUsers || [])
      .filter((orgUser) => orgUser && orgUser.organization)
      .map((orgUser) => ({
        id: orgUser.organization.id,
        name: orgUser.organization.name,
        role: orgUser.role,
      }));
  }

  async setDefaultOrganization(organizationId: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.organizationUserService.validateUserOrganizationMembership(
      currentUser.id,
      organizationId,
    );
    await this.organizationUserRepository.update(
      { userId: currentUser.id, isDefault: true },
      { isDefault: false },
    );
    await this.organizationUserRepository.update(
      { userId: currentUser.id, organizationId },
      { isDefault: true },
    );
    return { message: 'Default organization updated successfully.' };
  }
}
