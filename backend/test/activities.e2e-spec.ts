import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import request from 'supertest';
import { App } from 'supertest/types';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { Activity } from '../src/modules/activites/entities/activity.entity';
import { ActivityController } from '../src/modules/activites/activity.controller';
import { ActivityService } from '../src/modules/activites/activity.service';
import { ActivityTimelineService } from '../src/modules/activites/activity-timeline.service';
import { Note } from '../src/modules/notes/entities/note.entity';
import { Task } from '../src/modules/tasks/entities/task.entity';
import { Email } from '../src/modules/emails/entities/email.entity';
import { Contact } from '../src/modules/contacts/entities/contact.entity';
import { Company } from '../src/modules/companies/entities/company.entity';
import { Deal } from '../src/modules/deals/entities/deal.entity';
import { ActivityFollow } from '../src/modules/activites/entities/activity-follow.entity';

describe('ActivityController (e2e)', () => {
  let app: INestApplication<App>;
  const contactRepository = { exist: jest.fn() };
  const interactionService = { createInteraction: jest.fn() };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ActivityController],
      providers: [
        ActivityTimelineService,
        { provide: ActivityService, useValue: interactionService },
        { provide: getRepositoryToken(Activity), useValue: {} },
        { provide: getRepositoryToken(Note), useValue: {} },
        { provide: getRepositoryToken(Task), useValue: {} },
        { provide: getRepositoryToken(Email), useValue: {} },
        {
          provide: getRepositoryToken(Contact),
          useValue: contactRepository,
        },
        {
          provide: getRepositoryToken(Company),
          useValue: { exist: jest.fn() },
        },
        { provide: getRepositoryToken(Deal), useValue: { exist: jest.fn() } },
        { provide: getRepositoryToken(ActivityFollow), useValue: {} },
        {
          provide: ClsService,
          useValue: { get: () => ({ id: 5, organizationId: 7 }) },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  beforeEach(() => {
    jest.clearAllMocks();
    contactRepository.exist.mockResolvedValue(false);
  });

  it('blocks timeline reads for a record outside the active organization', async () => {
    await request(app.getHttpServer())
      .get('/activities/timeline?trackableType=Contact&trackableId=91')
      .expect(404);

    expect(contactRepository.exist).toHaveBeenCalledWith({
      where: { id: 91, organizationId: 7 },
    });
  });

  it('validates timeline query values', async () => {
    await request(app.getHttpServer())
      .get('/activities/timeline?trackableType=Unknown&trackableId=1')
      .expect(400);
  });

  it('validates call and meeting log bodies', async () => {
    await request(app.getHttpServer())
      .post('/activities/interactions')
      .send({ type: 'Call', trackableId: 3 })
      .expect(400);
    expect(interactionService.createInteraction).not.toHaveBeenCalled();
  });
});
