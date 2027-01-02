import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { CallLog } from './entities/call-log.entity';
import { CreateCallLogDto } from './dto/create-call-log.dto';
import { UpdateCallLogDto } from './dto/update-call-log.dto';
import { ListCallLogsDto } from './dto/list-call-logs.dto';
import { Activity } from '../activites/entities/activity.entity';
import { ActionType } from '../activites/enums/action-type.enum';
import { TrackableType } from '../activites/enums/trackable-type.enum';
import { CallStatus, CallType } from './enums/call-log.enum';
import { SlaService } from '../sla/sla.service';

@Injectable()
export class CallLogService {
  constructor(
    @InjectRepository(CallLog)
    private readonly callLogRepository: Repository<CallLog>,
    @InjectRepository(Activity)
    private readonly activityRepository: Repository<Activity>,
    private readonly cls: ClsService,
    private readonly slaService: SlaService,
  ) {}

  async create(dto: CreateCallLogDto): Promise<CallLog> {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    const callLog = this.callLogRepository.create({
      ...dto,
      organizationId: user.organizationId,
      ownerId: user.id,
      duration: dto.duration ?? 0,
      startTime: dto.startTime ? new Date(dto.startTime) : new Date(),
      endTime: dto.endTime ? new Date(dto.endTime) : null,
    });

    const saved = await this.callLogRepository.save(callLog);

    // Automatically publish to activities timeline if attached to Deal, Lead, Contact, or Company
    await this.syncToActivityTimeline(saved, user);

    // Only a connected outbound call can satisfy first response SLA.
    if (saved.leadId && saved.type === CallType.OUTGOING && saved.status === CallStatus.COMPLETED && saved.duration > 0) {
      await this.slaService.markFirstResponse(
        saved.leadId,
        user.organizationId,
        saved.startTime ?? new Date(),
      );
    }

    return this.findOne(saved.id);
  }

  async findAll(dto: ListCallLogsDto) {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const take = dto.take ?? 50;
    const skip = dto.skip ?? 0;

    const qb = this.callLogRepository
      .createQueryBuilder('callLog')
      .leftJoinAndSelect('callLog.owner', 'owner')
      .leftJoinAndSelect('callLog.lead', 'lead')
      .leftJoinAndSelect('callLog.deal', 'deal')
      .leftJoinAndSelect('callLog.contact', 'contact')
      .leftJoinAndSelect('callLog.company', 'company')
      .where('callLog.organizationId = :orgId', { orgId: user.organizationId });

    if (dto.type) {
      qb.andWhere('callLog.type = :type', { type: dto.type });
    }

    if (dto.status) {
      qb.andWhere('callLog.status = :status', { status: dto.status });
    }

    if (dto.leadId) {
      qb.andWhere('callLog.leadId = :leadId', { leadId: dto.leadId });
    }

    if (dto.dealId) {
      qb.andWhere('callLog.dealId = :dealId', { dealId: dto.dealId });
    }

    if (dto.contactId) {
      qb.andWhere('callLog.contactId = :contactId', { contactId: dto.contactId });
    }

    if (dto.companyId) {
      qb.andWhere('callLog.companyId = :companyId', { companyId: dto.companyId });
    }

    if (dto.search && dto.search.trim()) {
      const term = `%${dto.search.trim()}%`;
      qb.andWhere(
        '(callLog.fromNumber ILIKE :term OR callLog.toNumber ILIKE :term OR callLog.callerName ILIKE :term OR callLog.receiverName ILIKE :term OR callLog.notes ILIKE :term)',
        { term },
      );
    }

    qb.orderBy('callLog.startTime', 'DESC').addOrderBy('callLog.id', 'DESC');

    const [data, totalCount] = await qb.take(take).skip(skip).getManyAndCount();

    return {
      data,
      totalCount,
      count: data.length,
      take,
      skip,
    };
  }

  async findOne(id: number): Promise<CallLog> {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);

    const callLog = await this.callLogRepository
      .createQueryBuilder('callLog')
      .leftJoinAndSelect('callLog.owner', 'owner')
      .leftJoinAndSelect('callLog.lead', 'lead')
      .leftJoinAndSelect('callLog.deal', 'deal')
      .leftJoinAndSelect('callLog.contact', 'contact')
      .leftJoinAndSelect('callLog.company', 'company')
      .where('callLog.id = :id AND callLog.organizationId = :orgId', {
        id,
        orgId: user.organizationId,
      })
      .getOne();

    if (!callLog) {
      throw new NotFoundException(`Call log #${id} not found`);
    }

    return callLog;
  }

  async update(id: number, dto: UpdateCallLogDto): Promise<CallLog> {
    const callLog = await this.findOne(id);

    Object.assign(callLog, {
      ...dto,
      ...(dto.startTime ? { startTime: new Date(dto.startTime) } : {}),
      ...(dto.endTime ? { endTime: new Date(dto.endTime) } : {}),
    });

    await this.callLogRepository.save(callLog);
    return this.findOne(id);
  }

  async remove(id: number): Promise<{ success: boolean }> {
    const callLog = await this.findOne(id);
    await this.callLogRepository.softRemove(callLog);
    return { success: true };
  }

  private async syncToActivityTimeline(callLog: CallLog, user: CurrentUserContext): Promise<void> {
    try {
      let trackableType: TrackableType | null = null;
      let trackableId: number | null = null;

      if (callLog.dealId) {
        trackableType = TrackableType.DEAL;
        trackableId = callLog.dealId;
      } else if (callLog.leadId) {
        // TrackableType doesn't have LEAD enum in some versions, fallback to check
        trackableType = TrackableType.LEAD;
        trackableId = callLog.leadId;
      } else if (callLog.contactId) {
        trackableType = TrackableType.CONTACT;
        trackableId = callLog.contactId;
      } else if (callLog.companyId) {
        trackableType = TrackableType.COMPANY;
        trackableId = callLog.companyId;
      }

      if (trackableType && trackableId) {
        const direction = callLog.type;
        const targetNumber = callLog.toNumber || callLog.fromNumber || '';
        const activity = this.activityRepository.create({
          organizationId: user.organizationId,
          ownerId: user.id,
          trackableId,
          trackableType: trackableType as any,
          action: ActionType.CALL,
          source: 'CallLog',
          parameters: {
            callLogId: callLog.id,
            type: callLog.type,
            status: callLog.status,
            durationSeconds: callLog.duration,
            duration: callLog.duration,
            fromNumber: callLog.fromNumber,
            toNumber: callLog.toNumber,
            callerName: callLog.callerName,
            receiverName: callLog.receiverName,
            recordingUrl: callLog.recordingUrl,
            notes: callLog.notes,
            subject: `${direction} Call: ${targetNumber || callLog.status}`,
            outcome: callLog.status,
          },
        });
        await this.activityRepository.save(activity);
      }
    } catch {
      // Activity timeline sync failure should not block call log creation
    }
  }
}
