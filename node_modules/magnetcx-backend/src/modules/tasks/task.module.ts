import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Task } from './entities/task.entity';
import { TaskAssociation } from './entities/task-association.entity';
import { TaskService } from './task.service';
import { TaskAssociationService } from './task-association.service';
import { TaskController } from './task.controller';
import { TaskAssociationController } from './task-association.controller';
import { DealModule } from '../deals/deal.module';
import { ContactModule } from '../contacts/contact.module';
import { CompanyModule } from '../companies/company.module';
import { UserModule } from '../users/user.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Task, TaskAssociation]), forwardRef(() => DealModule), forwardRef(() => CompanyModule),
        ContactModule, UserModule
    ],
    controllers: [TaskController, TaskAssociationController],
    providers: [TaskService, TaskAssociationService],
    exports: [TaskService],
})
export class TaskModule { }
