import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { AssociationController } from '../src/modules/associations/association.controller';
import { AssociationService } from '../src/modules/associations/association.service';

describe('AssociationController (e2e)', () => {
  let app: INestApplication<App>;
  const service = {
    create: jest.fn(),
    findForRecord: jest.fn(),
    remove: jest.fn(),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AssociationController],
      providers: [
        { provide: AssociationService, useValue: service },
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

  beforeEach(() => jest.clearAllMocks());

  it('lists a record’s associations through the authenticated route', async () => {
    service.findForRecord.mockResolvedValue([{ id: 9 }]);
    await request(app.getHttpServer())
      .get('/associations/deal/31')
      .expect(200)
      .expect([{ id: 9 }]);
    expect(service.findForRecord).toHaveBeenCalledWith('deal', 31);
  });

  it('validates association write DTOs', async () => {
    await request(app.getHttpServer())
      .post('/associations')
      .send({ recordType: 'invalid', recordId: 1 })
      .expect(400);
    expect(service.create).not.toHaveBeenCalled();
  });
});
