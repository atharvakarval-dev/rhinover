import { NotFoundException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { Repository } from 'typeorm';
import { Task } from './entities/task.entity';
import { TaskQueue } from './entities/task-queue.entity';
import { TaskQueueItem } from './entities/task-queue-item.entity';
import { TaskQueueService } from './task-queue.service';

describe('TaskQueueService', () => {
  const queueFindOne = jest.fn();
  const taskFindOne = jest.fn();
  const itemSave = jest.fn();
  const itemFind = jest.fn();
  const clsGet = jest.fn();
  const queueRepository = {
    findOne: queueFindOne,
    create: jest.fn((value: Partial<TaskQueue>) => value),
    save: jest.fn(),
    find: jest.fn(),
  } as unknown as Repository<TaskQueue>;
  const itemRepository = {
    findOne: jest.fn(),
    create: jest.fn((value: Partial<TaskQueueItem>) => value),
    save: itemSave,
    count: jest.fn(),
    find: itemFind,
    delete: jest.fn(),
  } as unknown as Repository<TaskQueueItem>;
  const taskRepository = {
    findOne: taskFindOne,
  } as unknown as Repository<Task>;
  const cls = {
    get: clsGet,
  } as unknown as ClsService;
  const service = new TaskQueueService(
    queueRepository,
    itemRepository,
    taskRepository,
    cls,
  );

  beforeEach(() => {
    jest.clearAllMocks();
    clsGet.mockReturnValue({ id: 5, organizationId: 7 });
  });

  it('rejects tasks outside the current organization', async () => {
    queueFindOne.mockResolvedValue({ id: 4 } as TaskQueue);
    taskFindOne.mockResolvedValue(null);

    await expect(service.addTask(4, { taskId: 92 })).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(taskFindOne).toHaveBeenCalledWith({
      where: { id: 92, organizationId: 7 },
      select: { id: true },
    });
    expect(itemSave).not.toHaveBeenCalled();
  });

  it('rejects queues outside the current organization', async () => {
    queueFindOne.mockResolvedValue(null);

    await expect(service.listTasks(88)).rejects.toBeInstanceOf(
      NotFoundException,
    );
    expect(queueFindOne).toHaveBeenCalledWith({
      where: { id: 88, organizationId: 7 },
      select: { id: true },
    });
    expect(itemFind).not.toHaveBeenCalled();
  });
});
