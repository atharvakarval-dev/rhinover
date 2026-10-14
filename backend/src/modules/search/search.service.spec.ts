import { NotFoundException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { SearchService } from './search.service';

const makeQueryBuilder = (result: unknown[]) => {
  const builder = {
    where: jest.fn(),
    andWhere: jest.fn(),
    select: jest.fn(),
    orderBy: jest.fn(),
    take: jest.fn(),
    getMany: jest.fn().mockResolvedValue(result),
  };
  for (const method of [
    builder.where,
    builder.andWhere,
    builder.select,
    builder.orderBy,
    builder.take,
  ]) {
    method.mockReturnValue(builder);
  }
  return builder;
};

describe('SearchService', () => {
  const contactBuilder = makeQueryBuilder([]);
  const companyBuilder = makeQueryBuilder([]);
  const dealBuilder = makeQueryBuilder([]);
  const contacts = {
    createQueryBuilder: jest.fn(() => contactBuilder),
    findOne: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
  };
  const companies = {
    createQueryBuilder: jest.fn(() => companyBuilder),
    findOne: jest.fn(),
  };
  const deals = {
    createQueryBuilder: jest.fn(() => dealBuilder),
    findOne: jest.fn(),
  };
  const leadBuilder = makeQueryBuilder([]);
  const leads = {
    createQueryBuilder: jest.fn(() => leadBuilder),
    findOne: jest.fn(),
  };
  const callLogs = {
    createQueryBuilder: jest.fn(() => makeQueryBuilder([])),
    findOne: jest.fn(),
  };
  const products = {
    createQueryBuilder: jest.fn(() => makeQueryBuilder([])),
    findOne: jest.fn(),
  };
  const views = { createQueryBuilder: jest.fn() };
  const recent = { upsert: jest.fn() };
  const tags = { upsert: jest.fn(), delete: jest.fn() };
  const organizationUsers = { exist: jest.fn() };
  const cls = {
    get: jest.fn(() => ({ id: 12, organizationId: 41 })),
  } as unknown as ClsService;
  const service = new SearchService(
    contacts as never,
    companies as never,
    deals as never,
    leads as never,
    callLogs as never,
    products as never,
    views as never,
    recent as never,
    tags as never,
    organizationUsers as never,
    cls,
  );

  beforeEach(() => jest.clearAllMocks());

  it('scopes global record searches to the active organization', async () => {
    await service.search('northwind');

    expect(contactBuilder.where).toHaveBeenCalledWith(
      'c.organizationId = :organizationId',
      { organizationId: 41 },
    );
    expect(companyBuilder.where).toHaveBeenCalledWith(
      'c.organizationId = :organizationId',
      { organizationId: 41 },
    );
    expect(dealBuilder.where).toHaveBeenCalledWith(
      'd.organizationId = :organizationId',
      { organizationId: 41 },
    );
  });

  it('does not record a recently viewed record from another organization', async () => {
    contacts.findOne.mockResolvedValue(null);

    await expect(service.recordView('contact', 900)).rejects.toBeInstanceOf(
      NotFoundException,
    );

    expect(contacts.findOne).toHaveBeenCalled();
    expect(recent.upsert).not.toHaveBeenCalled();
  });

  it('rejects bulk changes when any selected record is outside the organization', async () => {
    contacts.count.mockResolvedValue(0);

    await expect(
      service.bulkAction('contact', { ids: [900], action: 'delete' }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(contacts.count).toHaveBeenCalled();
    expect(tags.upsert).not.toHaveBeenCalled();
  });

  it('assigns selected records only to an active organization member', async () => {
    contacts.count.mockResolvedValue(1);
    contacts.update.mockResolvedValue({ affected: 1 });
    organizationUsers.exist.mockResolvedValue(true);

    await expect(
      service.bulkAction('contact', {
        ids: [7],
        action: 'assign',
        ownerId: 13,
      }),
    ).resolves.toEqual({ updated: 1 });

    expect(organizationUsers.exist).toHaveBeenCalledWith({
      where: { userId: 13, organizationId: 41 },
    });
  });
});
