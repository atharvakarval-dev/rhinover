import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ClsService } from 'nestjs-cls';
import request from 'supertest';
import { App } from 'supertest/types';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { Company } from '../src/modules/companies/entities/company.entity';
import { Contact } from '../src/modules/contacts/entities/contact.entity';
import { Deal } from '../src/modules/deals/entities/deal.entity';
import { DealCompany } from '../src/modules/deals/entities/deal-company.entity';
import { DealContact } from '../src/modules/deals/entities/deal-contact.entity';
import { AssociationObjectType } from '../src/modules/associations/association-object-type.enum';
import { RecordAssociation } from '../src/modules/associations/entities/record-association.entity';
import { AssociationController } from '../src/modules/associations/association.controller';
import { AssociationService } from '../src/modules/associations/association.service';

describe('AssociationController (e2e)', () => {
  let app: INestApplication<App>;
  const repositories = {
    association: {
      create: jest.fn((value: unknown) => value),
      find: jest.fn(),
      findOne: jest.fn(),
      remove: jest.fn(),
      save: jest.fn(),
    },
    contact: { findOne: jest.fn() },
    company: { findOne: jest.fn() },
    deal: { findOne: jest.fn() },
    dealCompany: { findOne: jest.fn(), save: jest.fn(), delete: jest.fn() },
    dealContact: { findOne: jest.fn(), save: jest.fn(), delete: jest.fn() },
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssociationController],
      providers: [
        AssociationService,
        {
          provide: getRepositoryToken(RecordAssociation),
          useValue: repositories.association,
        },
        {
          provide: getRepositoryToken(Contact),
          useValue: repositories.contact,
        },
        {
          provide: getRepositoryToken(Company),
          useValue: repositories.company,
        },
        { provide: getRepositoryToken(Deal), useValue: repositories.deal },
        {
          provide: getRepositoryToken(DealCompany),
          useValue: repositories.dealCompany,
        },
        {
          provide: getRepositoryToken(DealContact),
          useValue: repositories.dealContact,
        },
        {
          provide: ClsService,
          useValue: { get: () => ({ id: 4, organizationId: 7 }) },
        },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => app.close());

  beforeEach(() => {
    jest.clearAllMocks();
    repositories.association.find.mockResolvedValue([]);
    repositories.association.findOne.mockResolvedValue(null);
    repositories.association.save.mockImplementation((value: unknown) =>
      Promise.resolve({ id: 9, ...(value as Record<string, unknown>) }),
    );
    repositories.contact.findOne.mockResolvedValue({ id: 12 });
    repositories.company.findOne.mockResolvedValue({ id: 21 });
    repositories.deal.findOne.mockResolvedValue({ id: 31 });
    repositories.dealContact.findOne.mockResolvedValue(null);
    repositories.dealCompany.findOne.mockResolvedValue(null);
  });

  it('blocks a cross-tenant association read', async () => {
    repositories.contact.findOne.mockResolvedValue(null);

    await request(app.getHttpServer())
      .get('/associations/contact/99')
      .expect(404);
    expect(repositories.association.find).not.toHaveBeenCalled();
  });

  it('blocks a cross-tenant association create', async () => {
    repositories.company.findOne.mockResolvedValue(null);

    await request(app.getHttpServer())
      .post('/associations')
      .send({
        recordType: AssociationObjectType.CONTACT,
        recordId: 12,
        associatedType: AssociationObjectType.COMPANY,
        associatedId: 99,
      })
      .expect(404);
    expect(repositories.association.save).not.toHaveBeenCalled();
  });

  it('blocks a cross-tenant association delete', async () => {
    await request(app.getHttpServer()).delete('/associations/99').expect(404);
    expect(repositories.association.remove).not.toHaveBeenCalled();
  });

  it('hides archived associated records from association reads', async () => {
    repositories.association.find
      .mockResolvedValueOnce([
        {
          id: 9,
          organizationId: 7,
          recordType: AssociationObjectType.COMPANY,
          recordId: 21,
          associatedType: AssociationObjectType.CONTACT,
          associatedId: 12,
        },
      ])
      .mockResolvedValueOnce([]);
    repositories.company.findOne.mockResolvedValueOnce({ id: 21 });
    repositories.contact.findOne.mockResolvedValueOnce(null);

    await request(app.getHttpServer())
      .get('/associations/company/21')
      .expect(200)
      .expect([]);
  });

  it('returns the existing edge without creating a duplicate', async () => {
    const existing = {
      id: 9,
      organizationId: 7,
      recordType: AssociationObjectType.CONTACT,
      recordId: 12,
      associatedType: AssociationObjectType.DEAL,
      associatedId: 31,
    };
    repositories.association.findOne.mockResolvedValue(existing);
    repositories.dealContact.findOne.mockResolvedValue({ id: 10 });

    await request(app.getHttpServer())
      .post('/associations')
      .send({
        recordType: AssociationObjectType.DEAL,
        recordId: 31,
        associatedType: AssociationObjectType.CONTACT,
        associatedId: 12,
      })
      .expect(201)
      .expect((response) => expect(response.body).toMatchObject({ id: 9 }));

    expect(repositories.association.save).not.toHaveBeenCalled();
    expect(repositories.dealContact.save).not.toHaveBeenCalled();
  });

  it('validates association write DTOs', async () => {
    await request(app.getHttpServer())
      .post('/associations')
      .send({ recordType: 'invalid', recordId: 1 })
      .expect(400);
    expect(repositories.association.save).not.toHaveBeenCalled();
  });
});
