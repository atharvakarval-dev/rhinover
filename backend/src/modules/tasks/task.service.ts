import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Between,
  FindOptionsWhere,
  ILike,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { TrackableType } from './enums/trackable-type.enum';
import { TrackableTypePluralMap } from './constants/trackable-type-plural-map.constant';
import { UserService } from '../users/user.service';
import { TaskAssociationService } from './task-association.service';
import { Task } from './entities/task.entity';
import { TaskAssociation } from './entities/task-association.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { ListTaskDto } from './dto/list-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { PatchTaskDto } from './dto/patch-task.dto';
import { ListTaskByTrackableDto } from './dto/list-task-by-trackable.dto';
import type { TrackableEntity } from './task-association.service';
import { Status } from './enums/status.enum';
import { RecurrenceRule } from './enums/recurrence-rule.enum';

type TrackablePlural = (typeof TrackableTypePluralMap)[TrackableType];
type TaskAssociationView = TrackableEntity & { associationId?: number };
type ResolvedAssociations = Partial<
  Record<TrackableType, Map<number, TrackableEntity>>
>;

@Injectable()
export class TaskService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(TaskAssociation)
    private readonly taskAssociationRepository: Repository<TaskAssociation>,
    private readonly taskAssociationService: TaskAssociationService,
    private readonly userService: UserService,
    private readonly cls: ClsService,
  ) {}

  async create(params: CreateTaskDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { associations, ...taskParams } = params;

    await this.taskAssociationService.validate(associations ?? []);
    if (
      taskParams.assignedTo &&
      !(await this.userService.isValidIds([taskParams.assignedTo]))
    ) {
      throw new BadRequestException('Invalid task owner.');
    }

    const task = this.taskRepository.create({
      organizationId: currentUser.organizationId,
      ...taskParams,
      taskAssociations: associations,
    });
    await this.taskRepository.save(task);

    return { message: 'Task created successfully.' };
  }

  async findAll(params: ListTaskDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query, status, assignedTo, type, priority, dueOn } =
      params.filter || {};

    const filter: FindOptionsWhere<Task> = {
      organizationId: currentUser.organizationId,
      ...(query && { title: ILike(`%${query}%`) }),
      ...(status && { status }),
      ...(assignedTo && { assignedTo }),
      ...(type && { type }),
      ...(priority && { priority }),
    };

    if (dueOn?.min && dueOn?.max) {
      filter.dueOn = Between(dueOn.min, dueOn.max);
    } else if (dueOn?.min) {
      filter.dueOn = MoreThanOrEqual(dueOn.min);
    } else if (dueOn?.max) {
      filter.dueOn = LessThanOrEqual(dueOn.max);
    }

    const [tasks, total] = await this.taskRepository.findAndCount({
      where: filter,
      relations: ['taskAssociations'],
      take: params.take,
      skip: params.skip,
      order: {
        updatedAt: 'DESC',
      },
    });
    const taskAssociations = tasks.flatMap(
      (task) => task.taskAssociations || [],
    );
    const taskAssociationResponse = await Promise.all(
      this.taskAssociationService.resolve(taskAssociations),
    );
    const associationGroups =
      taskAssociationResponse.reduce<ResolvedAssociations>(
        (groups, [trackableType, entities]) => {
          groups[trackableType] = new Map(
            entities.map((entity) => [entity.id, entity]),
          );
          return groups;
        },
        {},
      );

    tasks.forEach((task) => {
      const associations: Partial<
        Record<TrackablePlural, TaskAssociationView[]>
      > = {};
      task.taskAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        const entity = associationGroups[association.trackableType]?.get(
          association.trackableId,
        );
        if (entity) (associations[trackableTypePlural] ||= []).push(entity);
      });
      Object.assign(task, { associations });
    });

    return { tasks, total };
  }

  async findMine(params: ListTaskDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return this.findAll({
      ...params,
      filter: { ...params.filter, assignedTo: currentUser.id },
    });
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const task = await this.taskRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      relations: ['taskAssociations'],
    });
    if (!task) throw new NotFoundException('Task not found.');
    const resolved = await Promise.all(
      this.taskAssociationService.resolve(task.taskAssociations || []),
    );
    const associationGroups = resolved.reduce<ResolvedAssociations>(
      (groups, [trackableType, entities]) => {
        groups[trackableType] = new Map(
          entities.map((entity) => [entity.id, entity]),
        );
        return groups;
      },
      {},
    );
    const associations: Partial<
      Record<TrackablePlural, TaskAssociationView[]>
    > = {};
    for (const association of task.taskAssociations || []) {
      const key = TrackableTypePluralMap[association.trackableType];
      const entity = associationGroups[association.trackableType]?.get(
        association.trackableId,
      );
      if (entity) (associations[key] ||= []).push(entity);
    }
    return { ...task, associations };
  }

  async findById(id: number): Promise<Task> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const task = await this.taskRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      relations: ['taskAssociations'],
    });
    if (!task) throw new NotFoundException('Task not found.');
    return task;
  }

  async update(id: number, updateTaskParams: UpdateTaskDto) {
    const { associations, ...taskParams } = updateTaskParams;

    const task = await this.findOne(id);

    await this.taskAssociationService.validate(associations ?? []);
    if (
      taskParams.assignedTo &&
      !(await this.userService.isValidIds([taskParams.assignedTo]))
    ) {
      throw new BadRequestException('Invalid task owner.');
    }

    task.taskAssociations =
      updateTaskParams.associations?.map((association) => {
        const taskAssociation = task.taskAssociations.find(
          (taskAssociation) =>
            taskAssociation.trackableId === association.trackableId &&
            taskAssociation.trackableType === association.trackableType,
        );
        return (
          taskAssociation || this.taskAssociationRepository.create(association)
        );
      }) || [];

    Object.assign(task, taskParams);
    await this.taskRepository.save(task);

    return { message: 'Task updated successfully.' };
  }

  async patch(id: number, taskParams: PatchTaskDto) {
    const task = await this.findById(id);
    const previousStatus = task.status;
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    if (taskParams.assignedTo) {
      const isValidAssignedTo = await this.userService.isValidIds([
        taskParams.assignedTo,
      ]);
      if (!isValidAssignedTo)
        throw new BadRequestException('Invalid task owner.');
    }

    Object.assign(task, taskParams);
    await this.taskRepository.save(task);

    if (
      String(previousStatus) !== String(Status.COMPLETED) &&
      String(task.status) === String(Status.COMPLETED) &&
      task.recurrenceRule
    ) {
      const nextDueOn = getNextDueDate(task.dueOn, task.recurrenceRule);
      if (
        !task.recurrenceUntil ||
        nextDueOn.getTime() <= new Date(task.recurrenceUntil).getTime()
      ) {
        const nextTask = this.taskRepository.create({
          organizationId: currentUser.organizationId,
          createdBy: currentUser.id,
          title: task.title,
          type: task.type,
          priority: task.priority,
          assignedTo: task.assignedTo,
          dueOn: nextDueOn,
          remindAt: task.remindAt
            ? shiftDate(
                task.remindAt,
                nextDueOn.getTime() - task.dueOn.getTime(),
              )
            : undefined,
          recurrenceRule: task.recurrenceRule,
          recurrenceUntil: task.recurrenceUntil,
          note: task.note,
          status: Status.PENDING,
          taskAssociations: (task.taskAssociations ?? []).map(
            ({ trackableId, trackableType }) =>
              this.taskAssociationRepository.create({
                trackableId,
                trackableType,
              }),
          ),
        });
        await this.taskRepository.save(nextTask);
      }
    }

    return { message: 'Task updated successfully.' };
  }

  async remove(id: number) {
    await this.findById(id);
    const result = await this.taskRepository.delete({ id });
    if (result.affected === 0)
      throw new NotFoundException(
        "The task you're trying to remove does not exist.",
      );
    return { message: 'Task removed successfully.' };
  }

  async findByTrackable(
    trackableId: number,
    trackableType: TrackableType,
    params: ListTaskByTrackableDto,
  ) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const [tasks, total] = await this.taskRepository
      .createQueryBuilder('tasks')
      .innerJoin(
        'tasks.taskAssociations',
        'filterAssociation',
        'filterAssociation.trackableId = :trackableId AND filterAssociation.trackableType = :trackableType',
        { trackableId, trackableType },
      )
      .leftJoinAndSelect('tasks.taskAssociations', 'taskAssociations')
      .leftJoinAndSelect('tasks.assignee', 'assignee')
      .leftJoinAndSelect('tasks.createdByUser', 'createdByUser')
      .where('tasks.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      })
      .orderBy('tasks.createdAt', 'DESC')
      .skip(params.skip)
      .take(params.take)
      .getManyAndCount();

    const taskAssociations = tasks.flatMap(
      (task) => task.taskAssociations || [],
    );
    const taskAssociationResponse = await Promise.all(
      this.taskAssociationService.resolve(taskAssociations),
    );
    const associationGroups =
      taskAssociationResponse.reduce<ResolvedAssociations>(
        (groups, [resolvedTrackableType, entities]) => {
          groups[resolvedTrackableType] = new Map(
            entities.map((entity) => [entity.id, entity]),
          );
          return groups;
        },
        {},
      );

    tasks.forEach((task) => {
      const associations: Partial<
        Record<TrackablePlural, TaskAssociationView[]>
      > = {};
      task.taskAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        const entity = associationGroups[association.trackableType]?.get(
          association.trackableId,
        );
        if (entity)
          (associations[trackableTypePlural] ||= []).push({
            ...entity,
            associationId: association.id,
          });
      });
      Object.assign(task, { associations });
    });

    return { tasks, total };
  }
}

function getNextDueDate(date: Date, rule: RecurrenceRule): Date {
  const nextDate = new Date(date);
  if (rule === RecurrenceRule.DAILY) nextDate.setDate(nextDate.getDate() + 1);
  if (rule === RecurrenceRule.WEEKLY) nextDate.setDate(nextDate.getDate() + 7);
  if (rule === RecurrenceRule.MONTHLY) {
    const dayOfMonth = nextDate.getDate();
    nextDate.setDate(1);
    nextDate.setMonth(nextDate.getMonth() + 1);
    const finalDayOfMonth = new Date(
      nextDate.getFullYear(),
      nextDate.getMonth() + 1,
      0,
    ).getDate();
    nextDate.setDate(Math.min(dayOfMonth, finalDayOfMonth));
  }
  return nextDate;
}

function shiftDate(date: Date, difference: number): Date {
  return new Date(date.getTime() + difference);
}
