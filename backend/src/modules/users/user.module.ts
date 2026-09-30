import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User } from './entities/user.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { EmailModule } from 'src/shared/email/email.module';

@Module({
    imports: [TypeOrmModule.forFeature([User, OrganizationUser]), EmailModule],
    controllers: [UserController],
    providers: [UserService],
    exports: [UserService],
})
export class UserModule {}
