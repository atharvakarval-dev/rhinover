import {
  ForbiddenException,
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';

import { User } from './entities/user.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { ListUserDto } from './dto/list-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { EmailService } from 'src/shared/email/email.service';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(OrganizationUser)
    private organizationUserRepository: Repository<OrganizationUser>,
    private readonly cls: ClsService,
    private readonly emailService: EmailService,
    private readonly dataSource: DataSource,
    private configService: ConfigService,
  ) {}

  async me(): Promise<any> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!currentUser?.id) throw new NotFoundException('User not authenticated.');
    const user = await this.usersRepository.findOne({
      where: { id: currentUser.id },
      relations: ['organizationUsers.organization'],
    });
    if (!user) throw new NotFoundException('User not found.');
    const organizations = (user.organizationUsers || [])
      .filter((orgUser) => orgUser && orgUser.organization)
      .map((orgUser) => ({
        id: orgUser.organizationId,
        name: orgUser.organization.name,
        role: orgUser.role,
        isDefault: orgUser.isDefault,
      }));
    return { ...user, organizations };
  }

  async create(createUserParams: CreateUserDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertOrganizationAdmin(
      currentUser.id,
      currentUser.organizationId,
    );
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserParams.email },
    });

    if (existingUser) {
      const existingOrgUser = await this.organizationUserRepository.findOne({
        where: {
          userId: existingUser.id,
          organizationId: currentUser.organizationId,
        },
      });
      if (existingOrgUser)
        throw new ConflictException('User with this email already exists.');

      const organizationUser = this.organizationUserRepository.create({
        userId: existingUser.id,
        organizationId: currentUser.organizationId,
        role: createUserParams.role,
      });
      await this.organizationUserRepository.save(organizationUser);

      return { message: 'User has been added successfully.' };
    }

    const tempPassword = Math.random().toString(36).slice(-8);
    const hashedPassword = await bcrypt.hash(tempPassword, 10);
    const user = this.usersRepository.create({
      email: createUserParams.email,
      firstName: createUserParams.firstName,
      lastName: createUserParams.lastName,
      mobileNumber: createUserParams.mobileNumber,
      password: hashedPassword,
      isVerified: true,
      isActive: true,
    });

    const organizationUser = this.organizationUserRepository.create({
      organizationId: currentUser.organizationId,
      role: createUserParams.role,
      isDefault: true,
    });
    user.organizationUsers = [organizationUser];
    await this.usersRepository.save(user);

    const currentUserObj = await this.usersRepository.findOne({
      where: { id: currentUser.id },
    });

    const appUrl = this.configService.get<string>('APP_URL');
    const body = `
            Hi ${createUserParams.firstName},
            <br/><br/>
            ${currentUserObj?.firstName} ${currentUserObj?.lastName} has added you on Rhinover.
            <br/><br/>
            You now have access to your workspace, team resources, and tools to get started immediately.
            <br/><br/>
            Your Login Details:
            <br/><br/>
            URL: <a href="${appUrl}">${appUrl}</a>
            <br/>
            Email: ${createUserParams.email}
            <br/>
            Password: ${tempPassword}
            <br/><br/>
            Kindly update your password once you log in.
            <br/><br/>
            Thanks & Regards,
            <br/>
            Rhinover Team
        `;
    void this.emailService.sendEmail(
      createUserParams.email,
      "Rhinover - Access granted to your organization's workspace",
      body,
    );

    return { message: 'User has been added successfully.' };
  }

  async search(query: string) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const queryBuilder = this.usersRepository
      .createQueryBuilder('users')
      .innerJoin('organizations_users', 'ou', 'ou.user_id = users.id')
      .where('ou.organization_id = :organizationId', {
        organizationId: currentUser.organizationId,
      })
      .orderBy('users.createdAt', 'DESC')
      .take(10)
      .skip(0);

    if (query) {
      queryBuilder.andWhere(
        `(
                users.firstName ILIKE :query OR
                users.lastName ILIKE :query OR
                users.email ILIKE :query OR
                users.mobileNumber ILIKE :query OR
                CONCAT(users.firstName, ' ', users.lastName) ILIKE :query OR
                CONCAT(users.lastName, ' ', users.firstName) ILIKE :query
            )`,
        { query: `%${query}%` },
      );
    }

    const users = await queryBuilder.getMany();

    return { users };
  }

  async findAll(params: ListUserDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query } = params.filter || {};
    const queryBuilder = this.usersRepository
      .createQueryBuilder('users')
      .innerJoin(
        'users.organizationUsers',
        'ou',
        'ou.organization_id = :orgId',
        { orgId: currentUser.organizationId },
      )
      .select([
        'users.id',
        'users.firstName',
        'users.lastName',
        'users.email',
        'users.countryCode',
        'users.mobileNumber',
        'users.isActive',
        'users.isVerified',
        'users.createdAt',
        'users.updatedAt',
        'ou.role',
      ])
      .orderBy('users.updatedAt', 'DESC')
      .take(params.take)
      .skip(params.skip);

    if (query) {
      queryBuilder.andWhere(
        `(
                users.firstName ILIKE :query OR
                users.lastName ILIKE :query OR
                users.email ILIKE :query OR
                users.mobileNumber ILIKE :query OR
                CONCAT(users.firstName, ' ', users.lastName) ILIKE :query OR
                CONCAT(users.lastName, ' ', users.firstName) ILIKE :query
            )`,
        { query: `%${query}%` },
      );
    }

    const [usersList, total] = await queryBuilder.getManyAndCount();
    const users = usersList.map((user) => {
      return Object.assign(user, { role: user.organizationUsers[0].role });
    });
    return { users, total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const user = await this.usersRepository
      .createQueryBuilder('user')
      .innerJoinAndSelect(
        'user.organizationUsers',
        'organizationUser',
        'organizationUser.organizationId = :organizationId',
        { organizationId: currentUser.organizationId },
      )
      .where('user.id = :id', { id })
      .getOne();
    if (!user) throw new NotFoundException('User not found.');
    return { ...user, role: user.organizationUsers[0].role };
  }

  async update(id: number, updateUserParams: UpdateUserDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (id !== currentUser.id || updateUserParams.role !== undefined) {
      await this.assertOrganizationAdmin(
        currentUser.id,
        currentUser.organizationId,
      );
    }
    const userPromise = this.usersRepository.findOne({
      where: { id },
    });
    const orgUserPromise = this.organizationUserRepository.findOne({
      where: { userId: id, organizationId: currentUser.organizationId },
    });
    const [user, orgUser] = await Promise.all([userPromise, orgUserPromise]);
    if (!user || !orgUser) throw new NotFoundException('User not found.');

    const { role, ...userParams } = updateUserParams;
    Object.assign(user, userParams);
    Object.assign(orgUser, { role });
    await this.dataSource.transaction(async (manager) => {
      await manager.save(user);
      await manager.save(orgUser);
    });
    return { message: 'User has been updated successfully.' };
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

  async isValidIds(ids: number[]): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const count = await this.organizationUserRepository.count({
      where: {
        userId: In(ids),
        organizationId: currentUser.organizationId,
      },
    });
    return count === ids.length;
  }
}
