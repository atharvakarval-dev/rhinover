import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Organization } from './entities/organization.entity';
import { OrganizationUser } from './entities/organization-user.entity';
import { User } from '../users/entities/user.entity';
import { OrganizationService } from './organization.service';
import { OrganizationUserService } from './organization-user.service';
import { OrganizationController } from './organization.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Organization, OrganizationUser, User]),
        AuthModule
    ],
    providers: [OrganizationService, OrganizationUserService],
    controllers: [OrganizationController],
    exports: [OrganizationService, OrganizationUserService],
})
export class OrganizationModule { }
