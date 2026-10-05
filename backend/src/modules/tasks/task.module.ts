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
import { TaskQueue } from './entities/task-queue.entity';
import { TaskQueueItem } from './entities/task-queue-item.entity';
import { TaskQueueController } from './task-queue.controller';
import { TaskQueueService } from './task-queue.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Task, TaskAssociation, TaskQueue, TaskQueueItem]),
    forwardRef(() => DealModule),
    forwardRef(() => CompanyModule),
    ContactModule,
    UserModule,
  ],
  controllers: [TaskQueueController, TaskController, TaskAssociationController],
  providers: [TaskService, TaskAssociationService, TaskQueueService],
  exports: [TaskService],
})
export class TaskModule {}
