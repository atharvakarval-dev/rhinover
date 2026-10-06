import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  Repository,
  FindOptionsWhere,
  LessThanOrEqual,
  IsNull,
  In,
} from 'typeorm';
import {
  NurtureEnrollment,
  NurtureStatus,
} from './entities/nurture-enrollment.entity';
import { CreateNurtureDto } from './dto/create-nurture.dto';
import { UpdateNurtureDto } from './dto/update-nurture.dto';
import { ActivityService } from '../activites/activity.service';
import { TrackableType } from '../activites/enums/trackable-type.enum';
import { ActionType } from '../activites/enums/action-type.enum';

@Injectable()
export class NurtureService {
  constructor(
    @InjectRepository(NurtureEnrollment)
    private readonly nurtureRepository: Repository<NurtureEnrollment>,
    private readonly activityService: ActivityService,
  ) {}

  async create(organizationId: number, userId: number, dto: CreateNurtureDto) {
    if (!dto.contactId && !dto.companyId && !dto.dealId) {
      throw new BadRequestException(
        'Must provide at least one associated record (contactId, companyId, or dealId)',
      );
    }

    // Check for existing active enrollment
    const existing = await this.nurtureRepository.findOne({
      where: [
        {
          organizationId,
          contactId: dto.contactId,
          status: In([NurtureStatus.ACTIVE, NurtureStatus.SNOOZED]),
        },
        {
          organizationId,
          companyId: dto.companyId,
          status: In([NurtureStatus.ACTIVE, NurtureStatus.SNOOZED]),
        },
        {
          organizationId,
          dealId: dto.dealId,
          status: In([NurtureStatus.ACTIVE, NurtureStatus.SNOOZED]),
        },
      ].filter((w) => w.contactId || w.companyId || w.dealId),
    });

    if (existing) {
      throw new BadRequestException(
        'Record is already enrolled in active nurture.',
      );
    }

    const nurture = this.nurtureRepository.create({
      ...dto,
      organizationId,
      enrolledByUserId: userId,
      status: NurtureStatus.ACTIVE,
      enrollmentDate: new Date(),
    });

    const saved = await this.nurtureRepository.save(nurture);

    // Track activity
    await this.activityService.create({
      organizationId,
      ownerId: userId,
      trackableId: saved.id,
      trackableType: TrackableType.NURTURE_ENROLLMENT,
      action: ActionType.ENROLL,
      parameters: { reason: dto.reason },
    });

    return saved;
  }

  async findAll(organizationId: number, filter: any) {
    const where: FindOptionsWhere<NurtureEnrollment> = { organizationId };

    if (filter.status) where.status = filter.status;
    if (filter.ownerId) where.ownerId = filter.ownerId;
    if (filter.priority) where.priority = filter.priority;
    if (filter.reason) where.reason = filter.reason;
    if (filter.contactId) where.contactId = filter.contactId;

    if (filter.view === 'due') {
      where.status = NurtureStatus.ACTIVE;
      where.nextNurtureAt = LessThanOrEqual(new Date());
    } else if (filter.view === 'upcoming') {
      where.status = NurtureStatus.ACTIVE;
    } else if (filter.view === 'snoozed') {
      where.status = NurtureStatus.SNOOZED;
    }

    const [items, total] = await this.nurtureRepository.findAndCount({
      where,
      relations: ['contact', 'company', 'deal', 'owner'],
      order: {
        score: 'DESC',
        nextNurtureAt: 'ASC',
      },
      take: filter.limit || 50,
      skip: filter.offset || 0,
    });

    return { items, total };
  }

  async findOne(organizationId: number, id: number) {
    const nurture = await this.nurtureRepository.findOne({
      where: { organizationId, id },
      relations: ['contact', 'company', 'deal', 'owner'],
    });

    if (!nurture) {
      throw new NotFoundException('Nurture enrollment not found');
    }

    return nurture;
  }

  async update(organizationId: number, id: number, dto: UpdateNurtureDto) {
    const nurture = await this.findOne(organizationId, id);

    Object.assign(nurture, dto);
    const saved = await this.nurtureRepository.save(nurture);

    return saved;
  }

  async snooze(
    organizationId: number,
    id: number,
    userId: number,
    until: Date,
  ) {
    const nurture = await this.findOne(organizationId, id);
    nurture.status = NurtureStatus.SNOOZED;
    nurture.snoozedUntil = until;
    nurture.nextNurtureAt = until;

    const saved = await this.nurtureRepository.save(nurture);

    await this.activityService.create({
      organizationId,
      ownerId: userId,
      trackableId: saved.id,
      trackableType: TrackableType.NURTURE_ENROLLMENT,
      action: ActionType.SNOOZE,
      parameters: { until },
    });

    return saved;
  }

  async complete(organizationId: number, id: number, userId: number) {
    const nurture = await this.findOne(organizationId, id);
    nurture.status = NurtureStatus.COMPLETED;
    nurture.completedAt = new Date();

    const saved = await this.nurtureRepository.save(nurture);

    await this.activityService.create({
      organizationId,
      ownerId: userId,
      trackableId: saved.id,
      trackableType: TrackableType.NURTURE_ENROLLMENT,
      action: ActionType.COMPLETE,
      parameters: {},
    });

    return saved;
  }

  async exit(
    organizationId: number,
    id: number,
    userId: number,
    reason: string,
  ) {
    const nurture = await this.findOne(organizationId, id);
    nurture.status = NurtureStatus.EXITED;
    nurture.exitedAt = new Date();
    nurture.exitReason = reason;

    const saved = await this.nurtureRepository.save(nurture);

    await this.activityService.create({
      organizationId,
      ownerId: userId,
      trackableId: saved.id,
      trackableType: TrackableType.NURTURE_ENROLLMENT,
      action: ActionType.EXIT,
      parameters: { reason },
    });

    return saved;
  }

  async assign(
    organizationId: number,
    id: number,
    userId: number,
    ownerId: number,
  ) {
    const nurture = await this.findOne(organizationId, id);
    nurture.ownerId = ownerId;

    const saved = await this.nurtureRepository.save(nurture);

    await this.activityService.create({
      organizationId,
      ownerId: userId,
      trackableId: saved.id,
      trackableType: TrackableType.NURTURE_ENROLLMENT,
      action: ActionType.ASSIGN,
      recipientId: ownerId,
      recipientType: TrackableType.USER as any,
      parameters: {},
    });

    return saved;
  }
}
