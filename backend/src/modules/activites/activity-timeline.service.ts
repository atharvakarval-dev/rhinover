import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ObjectLiteral, Repository, SelectQueryBuilder } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from 'src/common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { Activity } from './entities/activity.entity';
import { TrackableType } from './enums/trackable-type.enum';
import { ListTimelineDto } from './dto/list-timeline.dto';
import { Note } from '../notes/entities/note.entity';
import { Task } from '../tasks/entities/task.entity';
import { Email } from '../emails/entities/email.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { ActivityFollow } from './entities/activity-follow.entity';
import { RecordFollowDto } from './dto/record-follow.dto';

const TIMELINE_KINDS = ['activity', 'email', 'note', 'task'] as const;
type TimelineKind = (typeof TIMELINE_KINDS)[number];

interface TimelineItem {
  id: string;
  kind: TimelineKind;
  occurredAt: Date;
  title: string;
  description?: string;
  actor?: { id: number; firstName: string; lastName: string } | null;
  metadata?: Record<string, unknown>;
}

interface TimelineCursor {
  occurredAt: string;
  kind: TimelineKind;
  id: number;
}

@Injectable()
export class ActivityTimelineService {
  constructor(
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    @InjectRepository(Note)
    private readonly noteRepository: Repository<Note>,
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
    @InjectRepository(Email)
    private readonly emailRepository: Repository<Email>,
    @InjectRepository(Contact)
    private readonly contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(ActivityFollow)
    private readonly followRepository: Repository<ActivityFollow>,
    private readonly cls: ClsService,
  ) {}

  async list(params: ListTimelineDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertTargetExists(params, user.organizationId);

    const cursor = params.cursor ? parseCursor(params.cursor) : undefined;
    const kinds = parseKinds(params.types);
    const take = params.take ?? 25;
    const [activities, notes, tasks, emails] = await Promise.all([
      kinds.has('activity')
        ? this.loadActivities(params, user.organizationId, cursor, take)
        : [],
      kinds.has('note')
        ? this.loadNotes(params, user.organizationId, cursor, take)
        : [],
      kinds.has('task')
        ? this.loadTasks(params, user.organizationId, cursor, take)
        : [],
      kinds.has('email')
        ? this.loadEmails(params, user.organizationId, cursor, take)
        : [],
    ]);

    const ordered = [...activities, ...notes, ...tasks, ...emails].sort(
      compareItems,
    );
    const page = ordered.slice(0, take);
    const lastItem = page.at(-1);
    return {
      items: page,
      nextCursor:
        ordered.length > take && lastItem ? encodeCursor(lastItem) : null,
    };
  }

  async follow(params: RecordFollowDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertTargetExists(params, user.organizationId);
    const where = {
      organizationId: user.organizationId,
      userId: user.id,
      trackableType: params.trackableType,
      trackableId: params.trackableId,
    };
    const existing = await this.followRepository.findOne({ where });
    if (!existing) {
      await this.followRepository.save(
        this.followRepository.create({ ...where, createdBy: user.id }),
      );
    }
    return { isFollowing: true };
  }

  async unfollow(params: RecordFollowDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertTargetExists(params, user.organizationId);
    await this.followRepository.delete({
      organizationId: user.organizationId,
      userId: user.id,
      trackableType: params.trackableType,
      trackableId: params.trackableId,
    });
    return { isFollowing: false };
  }

  async getFollowStatus(params: RecordFollowDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    await this.assertTargetExists(params, user.organizationId);
    const isFollowing = await this.followRepository.exist({
      where: {
        organizationId: user.organizationId,
        userId: user.id,
        trackableType: params.trackableType,
        trackableId: params.trackableId,
      },
    });
    return { isFollowing };
  }

  private async assertTargetExists(
    params: Pick<ListTimelineDto, 'trackableId' | 'trackableType'>,
    organizationId: number,
  ): Promise<void> {
    const target = { id: params.trackableId, organizationId };
    let exists = false;
    if (params.trackableType === TrackableType.CONTACT) {
      exists = await this.contactRepository.exist({ where: target });
    } else if (params.trackableType === TrackableType.COMPANY) {
      exists = await this.companyRepository.exist({ where: target });
    } else if (params.trackableType === TrackableType.DEAL) {
      exists = await this.dealRepository.exist({ where: target });
    }
    if (!exists) throw new NotFoundException('Record not found.');
  }

  private async loadActivities(
    params: ListTimelineDto,
    organizationId: number,
    cursor: TimelineCursor | undefined,
    take: number,
  ): Promise<TimelineItem[]> {
    const query = this.activityRepository
      .createQueryBuilder('activity')
      .leftJoinAndSelect('activity.owner', 'owner')
      .where('activity.organizationId = :organizationId', { organizationId })
      .andWhere('activity.trackableId = :trackableId', {
        trackableId: params.trackableId,
      })
      .andWhere('activity.trackableType = :trackableType', {
        trackableType: params.trackableType,
      });
    applyCursor(query, 'activity', 'activity', cursor);
    const rows = await query
      .orderBy('activity.createdAt', 'DESC')
      .addOrderBy('activity.id', 'DESC')
      .take(take + 1)
      .getMany();
    return rows.map((row) => ({
      id: `activity:${row.id}`,
      kind: 'activity',
      occurredAt: row.createdAt,
      title:
        typeof row.parameters.subject === 'string' && row.parameters.subject
          ? row.parameters.subject
          : row.action,
      description: describeActivity(row.action, row.parameters),
      actor: row.owner
        ? {
            id: row.owner.id,
            firstName: row.owner.firstName,
            lastName: row.owner.lastName,
          }
        : null,
      metadata: row.parameters,
    }));
  }

  private async loadNotes(
    params: ListTimelineDto,
    organizationId: number,
    cursor: TimelineCursor | undefined,
    take: number,
  ): Promise<TimelineItem[]> {
    const query = this.noteRepository
      .createQueryBuilder('note')
      .innerJoin(
        'note.noteAssociations',
        'association',
        'association.trackableId = :trackableId AND association.trackableType = :trackableType',
        params,
      )
      .leftJoinAndSelect('note.mentions', 'mention')
      .leftJoinAndSelect('note.createdByUser', 'actor')
      .where('note.organizationId = :organizationId', { organizationId });
    applyCursor(query, 'note', 'note', cursor);
    const rows = await query
      .orderBy('note.createdAt', 'DESC')
      .addOrderBy('note.id', 'DESC')
      .take(take + 1)
      .getMany();
    return rows.map((row) => ({
      id: `note:${row.id}`,
      kind: 'note',
      occurredAt: row.createdAt,
      title: 'Note',
      description: row.note,
      metadata: {
        isPinned: row.isPinned,
        tags: row.tags,
        mentions: row.mentions?.map(({ userId }) => userId) ?? [],
      },
      actor: row.createdByUser
        ? {
            id: row.createdByUser.id,
            firstName: row.createdByUser.firstName,
            lastName: row.createdByUser.lastName,
          }
        : null,
    }));
  }

  private async loadTasks(
    params: ListTimelineDto,
    organizationId: number,
    cursor: TimelineCursor | undefined,
    take: number,
  ): Promise<TimelineItem[]> {
    const query = this.taskRepository
      .createQueryBuilder('task')
      .innerJoin(
        'task.taskAssociations',
        'association',
        'association.trackableId = :trackableId AND association.trackableType = :trackableType',
        params,
      )
      .leftJoinAndSelect('task.createdByUser', 'actor')
      .where('task.organizationId = :organizationId', { organizationId });
    applyCursor(query, 'task', 'task', cursor);
    const rows = await query
      .orderBy('task.createdAt', 'DESC')
      .addOrderBy('task.id', 'DESC')
      .take(take + 1)
      .getMany();
    return rows.map((row) => ({
      id: `task:${row.id}`,
      kind: 'task',
      occurredAt: row.createdAt,
      title: row.title,
      description: row.note ?? undefined,
      actor: row.createdByUser
        ? {
            id: row.createdByUser.id,
            firstName: row.createdByUser.firstName,
            lastName: row.createdByUser.lastName,
          }
        : null,
      metadata: {
        status: row.status,
        priority: row.priority,
        dueOn: row.dueOn,
      },
    }));
  }

  private async loadEmails(
    params: ListTimelineDto,
    organizationId: number,
    cursor: TimelineCursor | undefined,
    take: number,
  ): Promise<TimelineItem[]> {
    const query = this.emailRepository
      .createQueryBuilder('email')
      .innerJoin(
        'email.emailAssociations',
        'association',
        'association.trackableId = :trackableId AND association.trackableType = :trackableType',
        params,
      )
      .leftJoinAndSelect('email.user', 'actor')
      .where('email.organizationId = :organizationId', { organizationId });
    applyCursor(query, 'email', 'email', cursor);
    const rows = await query
      .orderBy('email.createdAt', 'DESC')
      .addOrderBy('email.id', 'DESC')
      .take(take + 1)
      .getMany();
    return rows.map((row) => ({
      id: `email:${row.id}`,
      kind: 'email',
      occurredAt: row.createdAt,
      title: row.subject,
      description: `Email ${row.direction.toLowerCase()} - ${row.status.toLowerCase()}`,
      actor: row.user
        ? {
            id: row.user.id,
            firstName: row.user.firstName,
            lastName: row.user.lastName,
          }
        : null,
    }));
  }
}

function applyCursor(
  query: SelectQueryBuilder<ObjectLiteral>,
  alias: string,
  kind: TimelineKind,
  cursor?: TimelineCursor,
): void {
  if (!cursor) return;
  const timestamp = new Date(cursor.occurredAt);
  if (!Number.isFinite(timestamp.getTime())) {
    throw new BadRequestException('Invalid timeline cursor.');
  }
  if (kind < cursor.kind) {
    query.andWhere(`${alias}.createdAt < :cursorTime`, {
      cursorTime: timestamp,
    });
  } else if (kind > cursor.kind) {
    query.andWhere(`${alias}.createdAt <= :cursorTime`, {
      cursorTime: timestamp,
    });
  } else {
    query.andWhere(
      `(${alias}.createdAt < :cursorTime OR (${alias}.createdAt = :cursorTime AND ${alias}.id < :cursorId))`,
      { cursorTime: timestamp, cursorId: cursor.id },
    );
  }
}

function parseKinds(value?: string): Set<TimelineKind> {
  if (!value) return new Set(TIMELINE_KINDS);
  const requested = value.split(',').map((kind) => kind.trim());
  if (
    requested.some((kind) => !TIMELINE_KINDS.includes(kind as TimelineKind))
  ) {
    throw new BadRequestException('Unsupported timeline type filter.');
  }
  return new Set(requested as TimelineKind[]);
}

function parseCursor(value: string): TimelineCursor {
  try {
    const cursor: unknown = JSON.parse(
      Buffer.from(value, 'base64url').toString(),
    );
    if (
      typeof cursor === 'object' &&
      cursor !== null &&
      'occurredAt' in cursor &&
      typeof cursor.occurredAt === 'string' &&
      'kind' in cursor &&
      typeof cursor.kind === 'string' &&
      TIMELINE_KINDS.includes(cursor.kind as TimelineKind) &&
      'id' in cursor &&
      typeof cursor.id === 'number' &&
      Number.isInteger(cursor.id)
    ) {
      return cursor as TimelineCursor;
    }
  } catch {
    throw new BadRequestException('Invalid timeline cursor.');
  }
  throw new BadRequestException('Invalid timeline cursor.');
}

function encodeCursor(item: TimelineItem): string {
  const [, id] = item.id.split(':');
  return Buffer.from(
    JSON.stringify({
      occurredAt: item.occurredAt.toISOString(),
      kind: item.kind,
      id: Number(id),
    }),
  ).toString('base64url');
}

function compareItems(left: TimelineItem, right: TimelineItem): number {
  const timeDifference = right.occurredAt.getTime() - left.occurredAt.getTime();
  if (timeDifference !== 0) return timeDifference;
  const kindDifference = left.kind.localeCompare(right.kind);
  if (kindDifference !== 0) return kindDifference;
  return Number(right.id.split(':')[1]) - Number(left.id.split(':')[1]);
}

function describeActivity(
  action: string,
  parameters: Record<string, unknown>,
): string {
  const details = [
    typeof parameters.outcome === 'string' ? parameters.outcome : undefined,
    typeof parameters.durationSeconds === 'number'
      ? `${Math.floor(parameters.durationSeconds / 60)} min`
      : undefined,
    typeof parameters.notes === 'string' ? parameters.notes : undefined,
  ].filter((value): value is string => Boolean(value));
  return details.length ? details.join(' / ') : action;
}
