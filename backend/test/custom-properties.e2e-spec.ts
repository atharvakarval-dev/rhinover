import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { JwtAuthGuard } from '../src/modules/auth/jwt-auth.guard';
import { CustomPropertyController } from '../src/modules/custom-properties/custom-property.controller';
import { CustomPropertyService } from '../src/modules/custom-properties/custom-property.service';
import { CustomProperty } from '../src/modules/custom-properties/entities/custom-property.entity';
import { CustomPropertyValue } from '../src/modules/custom-properties/entities/custom-property-value.entity';
import { PropertyGroup } from '../src/modules/custom-properties/entities/property-group.entity';
import { OrganizationUser } from '../src/modules/organizations/entities/organization-user.entity';
import { PropertyValidationService } from '../src/modules/custom-properties/property-validation.service';

describe('CustomPropertyController tenant isolation (e2e)', () => {
  let app: INestApplication<App>;
  const valuesRepository = { find: jest.fn().mockResolvedValue([]) };
  const recordRepository = {
    findOne: jest.fn(({ where }: { where: { organizationId: number } }) =>
      Promise.resolve(where.organizationId === 8 ? { id: 41 } : null),
    ),
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CustomPropertyController],
      providers: [
        CustomPropertyService,
        PropertyValidationService,
        {
          provide: getRepositoryToken(CustomProperty),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(PropertyGroup),
          useValue: { find: jest.fn().mockResolvedValue([]) },
        },
        {
          provide: getRepositoryToken(CustomPropertyValue),
          useValue: valuesRepository,
        },
        { provide: getRepositoryToken(OrganizationUser), useValue: {} },
        {
          provide: DataSource,
          useValue: { getRepository: () => recordRepository },
        },
        {
          provide: ClsService,
          useValue: { get: () => ({ id: 3, organizationId: 7 }) },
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

  it('does not expose another organization record through a custom property route', async () => {
    await request(app.getHttpServer())
      .get('/custom-properties/records/contact/41')
      .expect(404);
    expect(recordRepository.findOne).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: 41, organizationId: 7 } }),
    );
    expect(valuesRepository.find).not.toHaveBeenCalled();
  });
});
