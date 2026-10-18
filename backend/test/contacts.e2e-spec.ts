import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { Company } from '../src/modules/companies/entities/company.entity';
import { Contact } from '../src/modules/contacts/entities/contact.entity';
import { ContactController } from '../src/modules/contacts/contact.controller';
import { ContactService } from '../src/modules/contacts/contact.service';
import { OrganizationUser } from '../src/modules/organizations/entities/organization-user.entity';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { EmailService } from '../src/modules/emails/email.service';
import { NoteService } from '../src/modules/notes/note.service';
import { TaskService } from '../src/modules/tasks/task.service';
import { CustomPropertyService } from '../src/modules/custom-properties/custom-property.service';

describe('ContactController archive and restore (e2e)', () => {
  let app: INestApplication<App>;
  let archived = false;
  const queryBuilder = {
    andWhere: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
  };
  const contactRepository = {
    createQueryBuilder: jest.fn(() => queryBuilder),
    findOne: jest.fn(({ withDeleted }: { withDeleted?: boolean } = {}) => {
      if (archived && !withDeleted) return Promise.resolve(null);
      return Promise.resolve({
        id: 4,
        organizationId: 7,
        deletedAt: archived ? new Date('2026-01-01T00:00:00.000Z') : null,
      });
    }),
    restore: jest.fn(() => {
      archived = false;
      return { affected: 1 };
    }),
    softRemove: jest.fn(() => {
      archived = true;
      return { id: 4 };
    }),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [ContactController],
      providers: [
        ContactService,
        { provide: getRepositoryToken(Contact), useValue: contactRepository },
        {
          provide: getRepositoryToken(Company),
          useValue: { findOne: jest.fn() },
        },
        {
          provide: getRepositoryToken(OrganizationUser),
          useValue: { findOne: jest.fn() },
        },
        { provide: DataSource, useValue: {} },
        {
          provide: ClsService,
          useValue: { get: () => ({ id: 3, organizationId: 7 }) },
        },
        { provide: NoteService, useValue: {} },
        { provide: TaskService, useValue: {} },
        { provide: EmailService, useValue: {} },
        {
          provide: CustomPropertyService,
          useValue: {
            saveRecordValuesInTransaction: jest.fn(),
            getRecordValues: jest.fn().mockResolvedValue({}),
          },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ transform: true, whitelist: true }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  beforeEach(() => {
    archived = false;
    jest.clearAllMocks();
    queryBuilder.andWhere.mockReturnThis();
    queryBuilder.getManyAndCount.mockImplementation(() =>
      Promise.resolve(archived ? [[], 0] : [[{ id: 4 }], 1]),
    );
  });

  it('hides archived contacts from list, get, and search and restores them', async () => {
    await request(app.getHttpServer()).delete('/contacts/4').expect(200);
    expect(archived).toBe(true);

    await request(app.getHttpServer()).get('/contacts/4').expect(404);
    await request(app.getHttpServer())
      .get('/contacts?take=10&skip=0')
      .expect(200)
      .expect(({ body }) =>
        expect(body).toMatchObject({ contacts: [], total: 0 }),
      );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'contacts.deletedAt IS NULL',
    );

    queryBuilder.andWhere.mockClear();
    await request(app.getHttpServer())
      .get('/contacts/search?take=10&skip=0')
      .expect(200)
      .expect(({ body }) =>
        expect(body).toMatchObject({ contacts: [], total: 0 }),
      );
    expect(queryBuilder.andWhere).toHaveBeenCalledWith(
      'contacts.deletedAt IS NULL',
    );

    await request(app.getHttpServer()).post('/contacts/4/restore').expect(201);
    expect(archived).toBe(false);
    await request(app.getHttpServer()).get('/contacts/4').expect(200);
  });
});
