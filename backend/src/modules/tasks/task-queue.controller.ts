import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AddTaskToQueueDto } from './dto/add-task-to-queue.dto';
import { CreateTaskQueueDto } from './dto/create-task-queue.dto';
import { TaskQueueService } from './task-queue.service';

@Controller('tasks/queues')
@UseGuards(JwtAuthGuard)
export class TaskQueueController {
  constructor(private readonly taskQueueService: TaskQueueService) {}

  @Get()
  list() {
    return this.taskQueueService.list();
  }

  @Post()
  create(@Body() body: CreateTaskQueueDto) {
    return this.taskQueueService.create(body);
  }

  @Get(':queueId/tasks')
  listTasks(@Param('queueId', ParseIntPipe) queueId: number) {
    return this.taskQueueService.listTasks(queueId);
  }

  @Post(':queueId/tasks')
  addTask(
    @Param('queueId', ParseIntPipe) queueId: number,
    @Body() body: AddTaskToQueueDto,
  ) {
    return this.taskQueueService.addTask(queueId, body);
  }

  @Delete(':queueId/tasks/:taskId')
  removeTask(
    @Param('queueId', ParseIntPipe) queueId: number,
    @Param('taskId', ParseIntPipe) taskId: number,
  ) {
    return this.taskQueueService.removeTask(queueId, taskId);
  }
}
