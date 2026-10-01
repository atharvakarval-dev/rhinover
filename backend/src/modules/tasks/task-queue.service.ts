import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { Repository } from 'typeorm';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Task } from './entities/task.entity';
import { TaskQueue } from './entities/task-queue.entity';
import { TaskQueueItem } from './entities/task-queue-item.entity';
import { AddTaskToQueueDto } from './dto/add-task-to-queue.dto';
import { CreateTaskQueueDto } from './dto/create-task-queue.dto';

@Injectable()
export class TaskQueueService {
  constructor(
    @InjectRepository(TaskQueue)
    private readonly queueRepository: Repository<TaskQueue>,
    @InjectRepository(TaskQueueItem)
    private readonly itemRepository: Repository<TaskQueueItem>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    private readonly cls: ClsService,
  ) {}

  async list() {
    const user = this.currentUser();
    const queues = await this.queueRepository.find({
      where: { organizationId: user.organizationId },
      order: { createdAt: 'DESC', id: 'DESC' },
    });
    const counts = await Promise.all(
      queues.map((queue) =>
        this.itemRepository.count({
          where: { organizationId: user.organizationId, queueId: queue.id },
        }),
      ),
    );
    return {
      queues: queues.map((queue, index) => ({
        id: queue.id,
        name: queue.name,
        taskCount: counts[index],
        createdAt: queue.createdAt,
      })),
    };
  }

  async create(params: CreateTaskQueueDto) {
    const user = this.currentUser();
    const queue = this.queueRepository.create({
      organizationId: user.organizationId,
      createdBy: user.id,
      name: params.name.trim(),
    });
    const saved = await this.queueRepository.save(queue);
    return { id: saved.id, name: saved.name, taskCount: 0 };
  }

  async listTasks(queueId: number) {
    const user = this.currentUser();
    await this.assertQueue(queueId, user.organizationId);
    const items = await this.itemRepository.find({
      where: { organizationId: user.organizationId, queueId },
      relations: { task: true },
      order: { position: 'ASC', id: 'ASC' },
    });
    return { tasks: items.map(({ task }) => task) };
  }

  async addTask(queueId: number, params: AddTaskToQueueDto) {
    const user = this.currentUser();
    await this.assertQueue(queueId, user.organizationId);
    const task = await this.taskRepository.findOne({
      where: { id: params.taskId, organizationId: user.organizationId },
      select: { id: true },
    });
    if (!task) throw new NotFoundException('Task not found.');

    const existing = await this.itemRepository.findOne({
      where: {
        organizationId: user.organizationId,
        queueId,
        taskId: task.id,
      },
    });
    if (existing) return { message: 'Task is already in this queue.' };

    const position = await this.itemRepository.count({
      where: { organizationId: user.organizationId, queueId },
    });
    await this.itemRepository.save(
      this.itemRepository.create({
        organizationId: user.organizationId,
        queueId,
        taskId: task.id,
        position,
      }),
    );
    return { message: 'Task added to queue.' };
  }

  async removeTask(queueId: number, taskId: number) {
    const user = this.currentUser();
    await this.assertQueue(queueId, user.organizationId);
    await this.itemRepository.delete({
      organizationId: user.organizationId,
      queueId,
      taskId,
    });
    return { message: 'Task removed from queue.' };
  }

  private currentUser(): CurrentUserContext {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }

  private async assertQueue(queueId: number, organizationId: number) {
    const queue = await this.queueRepository.findOne({
      where: { id: queueId, organizationId },
      select: { id: true },
    });
    if (!queue) throw new NotFoundException('Task queue not found.');
  }
}
