import { BadRequestException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { DataSource, Repository } from 'typeorm';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Contact } from '../contacts/entities/contact.entity';
import { Activity } from './entities/activity.entity';
import { ActionType } from './enums/action-type.enum';
import { InteractionType } from './enums/interaction-type.enum';
import { TrackableType } from './enums/trackable-type.enum';
import { ActivityService } from './activity.service';

describe('ActivityService', () => {
  const currentUser: CurrentUserContext = { id: 6, organizationId: 12 };
  const targetExists = jest.fn();
  const targetRepository = { exist: targetExists };
  const getRepository = jest.fn().mockReturnValue(targetRepository);
  const dataSource = {
    getRepository,
  } as unknown as DataSource;
  const savedValues: unknown[] = [];
  const activitySave = jest.fn((value: unknown) => {
    savedValues.push(value);
    return Promise.resolve(value);
  });
  const activityRepository = {
    create: jest.fn((value: unknown) => value),
    save: activitySave,
  } as unknown as Repository<Activity>;
  const cls = {
    get: jest.fn(() => currentUser),
  } as unknown as ClsService;
  const service = new ActivityService(activityRepository, dataSource, cls);

  beforeEach(() => {
    jest.clearAllMocks();
    targetExists.mockResolvedValue(true);
  });

  it('logs a call against an organization-owned record', async () => {
    await service.createInteraction({
      trackableType: TrackableType.CONTACT,
      trackableId: 44,
      type: InteractionType.CALL,
      subject: 'Renewal discussion',
      outcome: 'Follow-up required',
      durationSeconds: 420,
      recordingUrl: 'https://recordings.example.test/call/1',
    });

    expect(getRepository).toHaveBeenCalledWith(Contact);
    expect(targetExists).toHaveBeenCalledWith({
      where: { id: 44, organizationId: 12 },
    });
    expect(savedValues).toHaveLength(1);
    const saved = savedValues[0];
    expect(isRecord(saved)).toBe(true);
    if (!isRecord(saved) || !isRecord(saved.parameters)) {
      throw new Error('Expected the call activity payload to be an object.');
    }
    expect(saved.organizationId).toBe(12);
    expect(saved.ownerId).toBe(6);
    expect(saved.trackableId).toBe(44);
    expect(saved.trackableType).toBe(TrackableType.CONTACT);
    expect(saved.action).toBe(ActionType.CALL);
    expect(saved.parameters.outcome).toBe('Follow-up required');
    expect(saved.parameters.durationSeconds).toBe(420);
    expect(saved.parameters.recordingUrl).toBe(
      'https://recordings.example.test/call/1',
    );
  });

  it('rejects a call for a record outside the active organization', async () => {
    targetExists.mockResolvedValue(false);

    await expect(
      service.createInteraction({
        trackableType: TrackableType.CONTACT,
        trackableId: 99,
        type: InteractionType.MEETING,
        subject: 'Discovery',
        outcome: 'Booked follow-up',
        durationSeconds: 0,
      }),
    ).rejects.toBeInstanceOf(BadRequestException);
    expect(activitySave).not.toHaveBeenCalled();
  });
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
