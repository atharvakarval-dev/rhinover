import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Activity } from './entities/activity.entity';
import {
  DataSource,
  EntityManager,
  FindOptionsWhere,
  EntityTarget,
  ObjectLiteral,
  Repository,
} from 'typeorm';
import { CreateActivityDto } from './dto/create-activity.dto';
import { ListActivityDto } from './dto/list-activity.dto';
import { ClsService } from 'nestjs-cls';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { File } from '../files/entities/file.entity';
import { Note } from '../notes/entities/note.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Task } from '../tasks/entities/task.entity';
import { User } from '../users/entities/user.entity';
import { ActionType } from './enums/action-type.enum';
import { InteractionType } from './enums/interaction-type.enum';
import { CreateInteractionDto } from './dto/create-interaction.dto';
import { TrackableType } from './enums/trackable-type.enum';
import { BadRequestException } from '@nestjs/common';
import { Stage } from '../pipelines/entities/stage.entity';

@Injectable()
export class ActivityService {
  private readonly entityNameConfig: Record<
    string,
    { entity: EntityTarget<ObjectLiteral>; nameFields: string[] }
  >;

  constructor(
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly datasource: DataSource,
    private readonly cls: ClsService,
  ) {
    this.entityNameConfig = {
      [Company.name]: { entity: Company, nameFields: ['name'] },
      [Contact.name]: {
        entity: Contact,
        nameFields: ['firstName', 'lastName'],
      },
      [Deal.name]: { entity: Deal, nameFields: ['name'] },
      [File.name]: { entity: File, nameFields: ['originalName'] },
      [Note.name]: { entity: Note, nameFields: ['note'] },
      [Organization.name]: { entity: Organization, nameFields: ['name'] },
      [Pipeline.name]: { entity: Pipeline, nameFields: ['name'] },
      [Stage.name]: { entity: Stage, nameFields: ['name'] },
      [Task.name]: { entity: Task, nameFields: ['title'] },
      [User.name]: { entity: User, nameFields: ['firstName', 'lastName'] },
    };
  }

  async create(params: CreateActivityDto, manager?: EntityManager) {
    const repository = manager
      ? manager.getRepository(Activity)
      : this.activityRepository;
    const activity = repository.create(params);
    return await repository.save(activity);
  }

  async createInteraction(params: CreateInteractionDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const where = {
      id: params.trackableId,
      organizationId: currentUser.organizationId,
    };
    let exists = false;
    if (params.trackableType === TrackableType.CONTACT) {
      exists = await this.datasource.getRepository(Contact).exist({ where });
    } else if (params.trackableType === TrackableType.COMPANY) {
      exists = await this.datasource.getRepository(Company).exist({ where });
    } else if (params.trackableType === TrackableType.DEAL) {
      exists = await this.datasource.getRepository(Deal).exist({ where });
    }
    if (!exists) throw new BadRequestException('Invalid activity record.');

    return this.create({
      organizationId: currentUser.organizationId,
      ownerId: currentUser.id,
      trackableId: params.trackableId,
      trackableType: params.trackableType,
      action:
        params.type === InteractionType.CALL
          ? ActionType.CALL
          : ActionType.MEETING,
      parameters: {
        subject: params.subject,
        outcome: params.outcome,
        durationSeconds: params.durationSeconds,
        recordingUrl: params.recordingUrl,
        notes: params.notes,
      },
    });
  }

  async findAll(params: ListActivityDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const {
      trackableId,
      trackableType,
      action,
      ownerId,
      recipientId,
      recipientType,
    } = params.filter || {};
    const filter: FindOptionsWhere<Activity> = {
      organizationId: currentUser.organizationId,
      ...(trackableId && { trackableId }),
      ...(trackableType && { trackableType }),
      ...(action && { action }),
      ...(ownerId && { ownerId }),
      ...(recipientId && { recipientId }),
      ...(recipientType && { recipientType }),
    };

    const [activities, total] = await this.activityRepository.findAndCount({
      where: filter,
      relations: ['owner'],
      take: params.take,
      skip: params.skip,
      order: { createdAt: 'DESC' },
    });

    const nameMap = await this.resolveNames(activities);

    const enrichedActivities = activities.map((activity) => {
      return {
        ...activity,
        message: this.generateMessage(activity, nameMap),
      };
    });
    return { activities: enrichedActivities, total };
  }

  private generateMessage(
    activity: Activity,
    nameMap: Record<string, Record<number, string>>,
  ) {
    const { owner, trackableType, recipientId, recipientType, action } =
      activity;
    const ownerName = owner
      ? [owner.firstName, owner.lastName].filter(Boolean).join(' ')
      : 'System';
    const recipientName =
      nameMap[recipientType]?.[recipientId] || recipientType;

    const messageTemplates: Record<string, Record<string, string>> = {
      [Deal.name]: {
        [ActionType.CREATE]: `${ownerName} created a new deal`,
        [ActionType.UPDATE]: `${ownerName} updated the deal`,
        [ActionType.ASSIGN]: `${ownerName} assigned ${recipientName} as the deal owner`,
        [ActionType.MOVE]: `${ownerName} moved deal to ${recipientName}`,
      },
    };
    return messageTemplates[trackableType]?.[action];
  }

  private async resolveNames(activities: Activity[]) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const nameMap: Record<string, Record<number, string>> = {};
    const activityGroups = activities.reduce(
      (
        groupedActivities,
        { trackableType, trackableId, recipientType, recipientId },
      ) => {
        if (trackableType && trackableId)
          (groupedActivities[trackableType] ||= []).push(trackableId);
        if (recipientType && recipientId)
          (groupedActivities[recipientType] ||= []).push(recipientId);
        return groupedActivities;
      },
      {} as Record<string, number[]>,
    );

    const promises = Object.entries(activityGroups).map(async ([type, ids]) => {
      const entityConfig = this.entityNameConfig[type];
      if (!entityConfig || ids.length === 0) return;

      const repository = this.datasource.getRepository(entityConfig.entity);
      const query = repository
        .createQueryBuilder('record')
        .select('record.id', 'recordId');
      for (const field of entityConfig.nameFields) {
        query.addSelect(`record.${field}`, field);
      }
      query.where('record.id IN (:...ids)', { ids });

      if (entityConfig.entity === Stage) {
        query
          .innerJoin('record.pipeline', 'pipeline')
          .andWhere('pipeline.organizationId = :organizationId', {
            organizationId: currentUser.organizationId,
          });
      } else if (entityConfig.entity === User) {
        query
          .innerJoin('record.organizationUsers', 'organizationUser')
          .andWhere('organizationUser.organizationId = :organizationId', {
            organizationId: currentUser.organizationId,
          });
      } else if (entityConfig.entity === Organization) {
        query.andWhere('record.id = :organizationId', {
          organizationId: currentUser.organizationId,
        });
      } else {
        query.andWhere('record.organizationId = :organizationId', {
          organizationId: currentUser.organizationId,
        });
      }

      const records = await query.getRawMany<Record<string, unknown>>();

      nameMap[type] = {};
      records.forEach((record) => {
        const name = entityConfig.nameFields
          .map((field) => displayNamePart(record[field]))
          .join(' ')
          .trim();
        nameMap[type][Number(record.recordId)] = name;
      });
    });
    await Promise.all(promises);

    return nameMap;
  }
}

function displayNamePart(value: unknown): string {
  return typeof value === 'string' || typeof value === 'number'
    ? String(value)
    : '';
}
