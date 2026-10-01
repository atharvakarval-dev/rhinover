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

    const [_, isValidAssignedTo] = await Promise.all([
      this.taskAssociationService.validate(associations ?? []),
      taskParams.assignedTo &&
        this.userService.isValidIds([taskParams.assignedTo]),
    ]);

    if (taskParams.assignedTo && !isValidAssignedTo)
      throw new BadRequestException('Invalid task owner.');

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
    const taskAssociationPromises =
      this.taskAssociationService.resolve(taskAssociations);
    const taskAssociationResponse = await Promise.all(taskAssociationPromises);
    const associationGroups = taskAssociationResponse.reduce(
      (association, [trackableType, entities]) => {
        const entitiesMap = entities.map((entity) => [entity.id, entity]);
        association[trackableType] = Object.fromEntries(entitiesMap);
        return association;
      },
      {} as Record<TrackableType, Record<number, any>>,
    );

    tasks.forEach((task) => {
      const associations = {};
      task.taskAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        associations[trackableTypePlural] ||= [];
        associations[trackableTypePlural].push(
          associationGroups[association.trackableType][association.trackableId],
        );
      });
      Object.assign(task, { associations });
    });

    return { tasks, total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const task = await this.taskRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      relations: ['taskAssociations'],
    });
    if (!task) throw new NotFoundException('Task not found.');
    const resolved = await this.taskAssociationService.resolve(
      task.taskAssociations || [],
    );
    const associationGroups = resolved.reduce(
      (groups, [trackableType, entities]) => {
        groups[trackableType] = Object.fromEntries(
          entities.map((entity) => [entity.id, entity]),
        );
        return groups;
      },
      {} as Record<TrackableType, Record<number, any>>,
    );
    const associations = {} as Record<string, any[]>;
    for (const association of task.taskAssociations || []) {
      const key = TrackableTypePluralMap[association.trackableType];
      associations[key] ||= [];
      const entity =
        associationGroups[association.trackableType]?.[association.trackableId];
      if (entity) associations[key].push(entity);
    }
    return { ...task, associations };
  }

  async findById(id: number): Promise<Task> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const task = await this.taskRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
    });
    if (!task) throw new NotFoundException('Task not found.');
    return task;
  }

  async update(id: number, updateTaskParams: UpdateTaskDto) {
    const { associations, ...taskParams } = updateTaskParams;

    const task = await this.findOne(id);

    const [_, isValidAssignedTo] = await Promise.all([
      this.taskAssociationService.validate(associations ?? []),
      taskParams.assignedTo &&
        this.userService.isValidIds([taskParams.assignedTo]),
    ]);

    if (taskParams.assignedTo && !isValidAssignedTo)
      throw new BadRequestException('Invalid task owner.');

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

    if (taskParams.assignedTo) {
      const isValidAssignedTo = await this.userService.isValidIds([
        taskParams.assignedTo,
      ]);
      if (!isValidAssignedTo)
        throw new BadRequestException('Invalid task owner.');
    }

    Object.assign(task, taskParams);
    await this.taskRepository.save(task);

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
    const taskAssociationPromises =
      this.taskAssociationService.resolve(taskAssociations);
    const taskAssociationResponse = await Promise.all(taskAssociationPromises);
    const associationGroups = taskAssociationResponse.reduce(
      (association, [trackableType, entities]) => {
        const entitiesMap = entities.map((entity) => [entity.id, entity]);
        association[trackableType] = Object.fromEntries(entitiesMap);
        return association;
      },
      {} as Record<TrackableType, Record<number, any>>,
    );

    tasks.forEach((task) => {
      const associations = {};
      task.taskAssociations.forEach((association) => {
        const trackableTypePlural =
          TrackableTypePluralMap[association.trackableType];
        associations[trackableTypePlural] ||= [];
        associations[trackableTypePlural].push({
          associationId: association.id,
          ...associationGroups[association.trackableType][
            association.trackableId
          ],
        });
      });
      Object.assign(task, { associations });
    });

    return { tasks, total };
  }
}
