import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { DataSource, Repository } from 'typeorm';
import { LeadService } from './lead.service';
import { Lead } from './entities/lead.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Company } from '../companies/entities/company.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';
import { Stage } from '../pipelines/entities/stage.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { ActivityService } from '../activites/activity.service';
import { CustomPropertyService } from '../custom-properties/custom-property.service';
import { TerritoryService } from '../territories/territory.service';
import { SlaService } from '../sla/sla.service';
import { LeadStatus } from './enums/lead-status.enum';

describe('LeadService', () => {
  let service: LeadService;
  let clsMock: Partial<ClsService>;
  let leadRepoMock: Partial<Repository<Lead>>;
  let orgUserRepoMock: Partial<Repository<OrganizationUser>>;
  let pipelineRepoMock: Partial<Repository<Pipeline>>;
  let stageRepoMock: Partial<Repository<Stage>>;
  let dataSourceMock: Partial<DataSource>;
  let activityServiceMock: Partial<ActivityService>;
  let customPropertyServiceMock: Partial<CustomPropertyService>;
  let territoryServiceMock: Partial<TerritoryService>;
  let slaServiceMock: Partial<SlaService>;

  const currentOrgId = 42;
  const currentUserId = 10;

  it('rejects both empty and whitespace-only leads before persistence', async () => {
    await expect(service.create({})).rejects.toThrow(BadRequestException);
    await expect(service.create({ firstName: '  ', email: '' })).rejects.toThrow(BadRequestException);
    expect(dataSourceMock.transaction).not.toHaveBeenCalled();
  });

  beforeEach(() => {
    clsMock = {
      get: jest.fn().mockReturnValue({
        id: currentUserId,
        organizationId: currentOrgId,
      }),
    };

    leadRepoMock = {
      findOne: jest.fn(),
      find: jest.fn(),
      save: jest.fn(),
      createQueryBuilder: jest.fn(),
    };

    orgUserRepoMock = {
      findOne: jest.fn(),
    };

    pipelineRepoMock = {
      findOne: jest.fn(),
    };

    stageRepoMock = {
      findOne: jest.fn(),
    };

    activityServiceMock = {
      create: jest.fn().mockResolvedValue({} as any),
    };

    customPropertyServiceMock = {
      saveRecordValuesInTransaction: jest.fn().mockResolvedValue(undefined),
    };

    territoryServiceMock = {
      routeLead: jest.fn().mockResolvedValue({}),
    };

    slaServiceMock = {
      applyPolicyToLead: jest.fn().mockResolvedValue(undefined),
      markFirstResponse: jest.fn().mockResolvedValue(undefined),
    };

    dataSourceMock = {
      transaction: jest.fn().mockImplementation(async (cb) => {
        const managerMock = {
          create: jest.fn((entityClass, data) => data),
          save: jest.fn((entity) => Promise.resolve({ id: 99, ...entity })),
          findOne: jest.fn().mockImplementation((entityClass) =>
            entityClass === Lead ? leadRepoMock.findOne() : Promise.resolve(null),
          ),
          getRepository: jest.fn().mockReturnValue({
            save: jest.fn().mockResolvedValue([]),
          }),
          createQueryBuilder: jest.fn().mockReturnValue({
            insert: jest.fn().mockReturnThis(),
            into: jest.fn().mockReturnThis(),
            values: jest.fn().mockReturnThis(),
            orIgnore: jest.fn().mockReturnThis(),
            execute: jest.fn().mockResolvedValue({}),
          }),
        };
        return cb(managerMock);
      }),
    };

    service = new LeadService(
      clsMock as ClsService,
      leadRepoMock as Repository<Lead>,
      {} as Repository<Deal>,
      {} as Repository<Contact>,
      {} as Repository<Company>,
      pipelineRepoMock as Repository<Pipeline>,
      stageRepoMock as Repository<Stage>,
      orgUserRepoMock as Repository<OrganizationUser>,
      activityServiceMock as ActivityService,
      customPropertyServiceMock as CustomPropertyService,
      territoryServiceMock as TerritoryService,
      slaServiceMock as SlaService,
      dataSourceMock as DataSource,
    );
  });

  describe('create', () => {
    it('rejects owner not belonging to the active organization', async () => {
      orgUserRepoMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.create({
          firstName: 'John',
          lastName: 'Doe',
          ownerId: 999, // foreign tenant or nonexistent
        }),
      ).rejects.toThrow(BadRequestException);

      expect(orgUserRepoMock.findOne).toHaveBeenCalledWith({
        where: { userId: 999, organizationId: currentOrgId },
        select: { id: true },
      });
    });

    it('creates lead successfully when owner belongs to organization', async () => {
      orgUserRepoMock.findOne = jest.fn().mockResolvedValue({ id: 1 });

      const result = await service.create({
        firstName: 'Jane',
        lastName: 'Doe',
        ownerId: 10,
      });

      expect(result).toBeDefined();
      expect(result.leadName).toBe('Jane Doe');
      expect(result.organizationId).toBe(currentOrgId);
    });
  });

  describe('convertToDeal', () => {
    it('rejects if lead is already converted', async () => {
      leadRepoMock.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        converted: true,
        convertedDealId: 100,
        leadName: 'Acme Lead',
      });

      await expect(
        service.convertToDeal(1, {
          pipelineId: 1,
          stageId: 2,
        }),
      ).rejects.toThrow(ConflictException);
    });

    it('rejects if pipeline does not belong to active organization', async () => {
      leadRepoMock.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        converted: false,
        leadName: 'Acme Lead',
      });
      pipelineRepoMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.convertToDeal(1, {
          pipelineId: 999,
          stageId: 2,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('rejects if stage does not belong to the pipeline', async () => {
      leadRepoMock.findOne = jest.fn().mockResolvedValue({
        id: 1,
        organizationId: currentOrgId,
        converted: false,
        leadName: 'Acme Lead',
      });
      pipelineRepoMock.findOne = jest.fn().mockResolvedValue({ id: 1, organizationId: currentOrgId });
      stageRepoMock.findOne = jest.fn().mockResolvedValue(null);

      await expect(
        service.convertToDeal(1, {
          pipelineId: 1,
          stageId: 999,
        }),
      ).rejects.toThrow(BadRequestException);
    });

    it('locks lead row and performs atomic conversion with associations', async () => {
      const mockLead = {
        id: 1,
        organizationId: currentOrgId,
        converted: false,
        leadName: 'Acme Lead',
        companyName: 'Acme Corp',
        email: 'alice@acme.com',
        firstName: 'Alice',
        lastName: 'Smith',
      };

      leadRepoMock.findOne = jest.fn().mockResolvedValue(mockLead);
      pipelineRepoMock.findOne = jest.fn().mockResolvedValue({ id: 1, organizationId: currentOrgId });
      stageRepoMock.findOne = jest.fn().mockResolvedValue({ id: 2, pipelineId: 1 });

      const result = await service.convertToDeal(1, {
        pipelineId: 1,
        stageId: 2,
        dealName: 'Acme Big Deal',
        amount: 50000,
      });

      expect(result).toBeDefined();
      expect(result.deal).toBeDefined();
      expect(result.lead.converted).toBe(true);
      expect(result.lead.status).toBe(LeadStatus.QUALIFIED);
      expect(activityServiceMock.create).toHaveBeenCalledTimes(2);
    });
  });
});
