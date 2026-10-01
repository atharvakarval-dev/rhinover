import { NotFoundException } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { IsNull, Repository } from 'typeorm';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { DealCompany } from '../deals/entities/deal-company.entity';
import { DealContact } from '../deals/entities/deal-contact.entity';
import { AssociationObjectType } from './association-object-type.enum';
import { AssociationService } from './association.service';
import { RecordAssociation } from './entities/record-association.entity';

describe('AssociationService', () => {
  const associationRepository = {
    findOne: jest.fn(),
    create: jest.fn((value: unknown) => value),
    save: jest.fn(),
    find: jest.fn(),
    remove: jest.fn(),
  };
  const contactRepository = { findOne: jest.fn() };
  const companyRepository = { findOne: jest.fn() };
  const dealRepository = { findOne: jest.fn() };
  const dealCompanyRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };
  const dealContactRepository = {
    findOne: jest.fn(),
    save: jest.fn(),
    delete: jest.fn(),
  };
  const cls = {
    get: jest.fn().mockReturnValue({ id: 4, organizationId: 7 }),
  };

  let service: AssociationService;

  beforeEach(() => {
    jest.clearAllMocks();
    cls.get.mockReturnValue({ id: 4, organizationId: 7 });
    service = new AssociationService(
      associationRepository as unknown as Repository<RecordAssociation>,
      contactRepository as unknown as Repository<Contact>,
      companyRepository as unknown as Repository<Company>,
      dealRepository as unknown as Repository<Deal>,
      dealCompanyRepository as unknown as Repository<DealCompany>,
      dealContactRepository as unknown as Repository<DealContact>,
      cls as unknown as ClsService,
    );
  });

  it('rejects an association whose target is outside the active organization', async () => {
    contactRepository.findOne.mockResolvedValue({ id: 12, organizationId: 7 });
    companyRepository.findOne.mockResolvedValue(null);

    await expect(
      service.create({
        recordType: AssociationObjectType.CONTACT,
        recordId: 12,
        associatedType: AssociationObjectType.COMPANY,
        associatedId: 99,
      }),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(contactRepository.findOne).toHaveBeenCalledWith({
      where: { id: 12, organizationId: 7, deletedAt: IsNull() },
      select: ['id'],
    });
    expect(companyRepository.findOne).toHaveBeenCalledWith({
      where: { id: 99, organizationId: 7, deletedAt: IsNull() },
      select: ['id'],
    });
    expect(associationRepository.save).not.toHaveBeenCalled();
  });

  it('does not list a record owned by another organization', async () => {
    contactRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findForRecord(AssociationObjectType.CONTACT, 99),
    ).rejects.toBeInstanceOf(NotFoundException);

    expect(contactRepository.findOne).toHaveBeenCalledWith({
      where: { id: 99, organizationId: 7, deletedAt: IsNull() },
      select: ['id'],
    });
    expect(associationRepository.find).not.toHaveBeenCalled();
  });

  it('stores a validated association under the active organization', async () => {
    contactRepository.findOne.mockResolvedValue({ id: 12 });
    dealRepository.findOne.mockResolvedValue({ id: 31 });
    associationRepository.findOne.mockResolvedValue(null);
    associationRepository.save.mockImplementation((value: unknown) =>
      Promise.resolve(value as RecordAssociation),
    );

    const result = await service.create({
      recordType: AssociationObjectType.DEAL,
      recordId: 31,
      associatedType: AssociationObjectType.CONTACT,
      associatedId: 12,
    });

    expect(associationRepository.save).toHaveBeenCalledWith(
      expect.objectContaining({
        organizationId: 7,
        recordType: AssociationObjectType.CONTACT,
        recordId: 12,
        associatedType: AssociationObjectType.DEAL,
        associatedId: 31,
        createdBy: 4,
      }),
    );
    expect(result.organizationId).toBe(7);
  });

  it('rejects deleting an association owned by another organization', async () => {
    associationRepository.findOne.mockResolvedValue(null);

    await expect(service.remove(90)).rejects.toBeInstanceOf(NotFoundException);

    expect(associationRepository.findOne).toHaveBeenCalledWith({
      where: { id: 90, organizationId: 7 },
    });
    expect(associationRepository.remove).not.toHaveBeenCalled();
  });

  it('returns an existing edge without inserting a duplicate', async () => {
    const existing = {
      id: 51,
      organizationId: 7,
      recordType: AssociationObjectType.CONTACT,
      recordId: 12,
      associatedType: AssociationObjectType.DEAL,
      associatedId: 31,
    } as RecordAssociation;
    contactRepository.findOne.mockResolvedValue({ id: 12 });
    dealRepository.findOne.mockResolvedValue({ id: 31 });
    associationRepository.findOne.mockResolvedValue(existing);
    dealContactRepository.findOne.mockResolvedValue({ id: 61 });

    await expect(
      service.create({
        recordType: AssociationObjectType.DEAL,
        recordId: 31,
        associatedType: AssociationObjectType.CONTACT,
        associatedId: 12,
      }),
    ).resolves.toBe(existing);

    expect(associationRepository.save).not.toHaveBeenCalled();
    expect(dealContactRepository.save).not.toHaveBeenCalled();
  });

  it('hides an association when the related record has been archived', async () => {
    const association = {
      id: 51,
      organizationId: 7,
      recordType: AssociationObjectType.COMPANY,
      recordId: 21,
      associatedType: AssociationObjectType.CONTACT,
      associatedId: 12,
    } as RecordAssociation;
    companyRepository.findOne.mockResolvedValue({ id: 21 });
    associationRepository.find
      .mockResolvedValueOnce([association])
      .mockResolvedValueOnce([]);
    contactRepository.findOne.mockResolvedValue(null);

    await expect(
      service.findForRecord(AssociationObjectType.COMPANY, 21),
    ).resolves.toEqual([]);
    expect(contactRepository.findOne).toHaveBeenLastCalledWith({
      where: { id: 12, organizationId: 7, deletedAt: expect.anything() },
      select: ['id'],
    });
  });
});
