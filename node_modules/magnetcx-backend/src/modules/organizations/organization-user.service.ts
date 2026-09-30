import { Injectable, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrganizationUser } from './entities/organization-user.entity';
import { OrganizationRole } from './enums/organization-role.enum';

@Injectable()
export class OrganizationUserService {
    constructor(
        @InjectRepository(OrganizationUser)
        private organizationUserRepository: Repository<OrganizationUser>,
    ) { }

    async addUserToOrganization(
        userId: number, 
        organizationId: number, 
        role: OrganizationRole = OrganizationRole.MEMBER,
        isDefault: boolean = false
    ): Promise<OrganizationUser> {
        const orgUser = this.organizationUserRepository.create({
            userId,
            organizationId,
            role,
            isDefault
        });
        return this.organizationUserRepository.save(orgUser);
    }

    async getDefaultOrganization(userId: number): Promise<OrganizationUser | null> {
        return this.organizationUserRepository.findOne({
            where: { userId, isDefault: true }
        });
    }

    async validateUserOrganizationMembership(userId: number, organizationId: number): Promise<void> {
        const orgUser = await this.organizationUserRepository.findOne({
            where: { userId, organizationId }
        });
        if (!orgUser) throw new ForbiddenException('You are not a member of this organization.');
    }
}
