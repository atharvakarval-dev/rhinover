import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, In, IsNull, Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Contact } from './entities/contact.entity';
import { CreateContactDto } from './dto/create-contact.dto';
import { UpdateContactDto } from './dto/update-contact.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { ListContactDto } from './dto/list-contact.dto';
import { SearchContactDto } from './dto/search-contact.dto';
import { Company } from '../companies/entities/company.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { BadRequestException } from '@nestjs/common';
import { RecordAssociation } from '../associations/entities/record-association.entity';
import { AssociationObjectType } from '../associations/association-object-type.enum';
import { CustomPropertyService } from '../custom-properties/custom-property.service';
import { CustomPropertyObjectType } from '../custom-properties/custom-property.enums';

@Injectable()
export class ContactService {
  constructor(
    @InjectRepository(Contact)
    private contactRepository: Repository<Contact>,
    @InjectRepository(Company)
    private readonly companyRepository: Repository<Company>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
    private readonly customPropertyService: CustomPropertyService,
  ) {}

  async create(createContactParams: CreateContactDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues = {}, ...contactParams } = createContactParams;
    await this.validateReferences(
      contactParams.ownerId,
      contactParams.companyId,
      currentUser.organizationId,
    );
    const existing = await this.contactRepository.findOne({
      where: {
        email: contactParams.email,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    if (existing) throw new ConflictException('Email already exists.');
    const contact = await this.dataSource.transaction(async (manager) => {
      const savedContact = await manager.getRepository(Contact).save({
        ...contactParams,
        organizationId: currentUser.organizationId,
      });
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.CONTACT,
        savedContact.id,
        customValues,
      );
      if (contactParams.companyId) {
        await manager.getRepository(RecordAssociation).save({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.CONTACT,
          recordId: savedContact.id,
          associatedType: AssociationObjectType.COMPANY,
          associatedId: contactParams.companyId,
          createdBy: currentUser.id,
        });
      }
      return savedContact;
    });
    return { message: 'Contact has been created successfully.', contact };
  }

  async search(params: SearchContactDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query } = params.filter || {};
    const queryBuilder = this.contactRepository
      .createQueryBuilder('contacts')
      .where('contacts.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      })
      .andWhere('contacts.deletedAt IS NULL')
      .orderBy('contacts.firstName', 'ASC')
      .take(params.take)
      .skip(params.skip);

    if (query) {
      queryBuilder.andWhere(
        `(
                    contacts.firstName ILIKE :query OR
                    contacts.lastName ILIKE :query OR
                    contacts.email ILIKE :query OR
                    contacts.contactNumber ILIKE :query OR
                    CONCAT(contacts.firstName, ' ', contacts.lastName) ILIKE :query OR
                    CONCAT(contacts.lastName, ' ', contacts.firstName) ILIKE :query
                )`,
        { query: `%${query}%` },
      );
    }

    const [contacts, total] = await queryBuilder.getManyAndCount();
    return { contacts, total };
  }

  async findAll(params: ListContactDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query, ownerId, companyId, archived } = params.filter || {};
    const showArchived =
      archived === true || archived === 'true' || archived === '1';
    const queryBuilder = this.contactRepository
      .createQueryBuilder('contacts')
      .where('contacts.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      });

    if (showArchived) {
      queryBuilder.withDeleted().andWhere('contacts.deletedAt IS NOT NULL');
    } else {
      queryBuilder.andWhere('contacts.deletedAt IS NULL');
    }

    queryBuilder
      .leftJoinAndSelect('contacts.owner', 'owner')
      .leftJoinAndSelect('contacts.company', 'company')
      .orderBy('contacts.createdAt', 'DESC')
      .take(params.take)
      .skip(params.skip);

    if (ownerId)
      queryBuilder.andWhere('contacts.ownerId = :ownerId', { ownerId });
    if (companyId)
      queryBuilder.andWhere('contacts.companyId = :companyId', { companyId });
    if (query) {
      queryBuilder.andWhere(
        `(
                contacts.firstName ILIKE :query OR
                contacts.lastName ILIKE :query OR
                contacts.email ILIKE :query OR
                contacts.contactNumber ILIKE :query OR
                CONCAT(contacts.firstName, ' ', contacts.lastName) ILIKE :query OR
                CONCAT(contacts.lastName, ' ', contacts.firstName) ILIKE :query
            )`,
        { query: `%${query}%` },
      );
    }

    const [contacts, total] = await queryBuilder.getManyAndCount();
    return { contacts: contacts.map(contact => ({ ...contact, company: contact.company?.name || contact.companyName })), total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const contact = await this.contactRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
      relations: ['owner'],
    });
    if (!contact) throw new NotFoundException('Contact not found.');
    return contact;
  }

  async findById(id: number): Promise<Contact> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const contact = await this.contactRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    if (!contact) throw new NotFoundException('Contact not found.');
    return contact;
  }

  async update(id: number, updateContactParams: UpdateContactDto) {
    const contact = await this.findById(id);
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues = {}, ...contactParams } = updateContactParams;
    await this.validateReferences(
      contactParams.ownerId,
      contactParams.companyId,
      currentUser.organizationId,
    );
    if (contactParams.email && contactParams.email !== contact.email) {
      const existing = await this.contactRepository.findOne({
        where: {
          email: contactParams.email,
          organizationId: contact.organizationId,
          deletedAt: IsNull(),
        },
      });
      if (existing && existing.id !== id)
        throw new ConflictException('Email already exists.');
    }
    await this.dataSource.transaction(async (manager) => {
      Object.assign(contact, contactParams);
      await manager.getRepository(Contact).save(contact);
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.CONTACT,
        contact.id,
        customValues,
      );
      if (contactParams.companyId !== undefined) {
        const associationRepository = manager.getRepository(RecordAssociation);
        await associationRepository.delete({
          organizationId: currentUser.organizationId,
          recordType: AssociationObjectType.CONTACT,
          recordId: contact.id,
          associatedType: AssociationObjectType.COMPANY,
        });
        if (contactParams.companyId !== null) {
          await associationRepository.save({
            organizationId: currentUser.organizationId,
            recordType: AssociationObjectType.CONTACT,
            recordId: contact.id,
            associatedType: AssociationObjectType.COMPANY,
            associatedId: contactParams.companyId,
            createdBy: currentUser.id,
          });
        }
      }
    });
    return { message: 'Contact has been updated successfully.' };
  }

  async remove(id: number) {
    const contact = await this.findById(id);
    await this.contactRepository.softRemove(contact);
    return { message: 'Contact has been archived.' };
  }

  async restore(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const contact = await this.contactRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      withDeleted: true,
      select: ['id', 'deletedAt'],
    });
    if (!contact) throw new NotFoundException('Contact not found.');
    if (contact.deletedAt) {
      await this.contactRepository.restore({
        id,
        organizationId: currentUser.organizationId,
      });
    }
    return { message: 'Contact has been restored.' };
  }

  private async validateReferences(
    ownerId: number | undefined,
    companyId: number | undefined,
    organizationId: number,
  ) {
    if (ownerId !== undefined) {
      const ownerMembership = await this.organizationUserRepository.findOne({
        where: { userId: ownerId, organizationId },
      });
      if (!ownerMembership)
        throw new BadRequestException('Invalid contact owner.');
    }
    if (companyId !== undefined && companyId !== null) {
      const company = await this.companyRepository.findOne({
        where: { id: companyId, organizationId },
        select: ['id'],
      });
      if (!company) throw new BadRequestException('Invalid contact company.');
    }
  }

  async isValidIds(ids: number[]): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const count = await this.contactRepository.count({
      where: {
        id: In(ids),
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    return count === ids.length;
  }

  async findByIds(ids: number[]): Promise<Contact[]> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const contacts = await this.contactRepository.findBy({
      id: In(ids),
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
    });
    return contacts;
  }

  async processEngagement(
    id: number,
    source: string,
    campaign: string,
    actionType: string,
  ) {
    const contact = await this.findById(id);

    // Attribution Logic
    if (source) contact.latestSource = source;
    if (campaign) contact.latestTouchCampaign = campaign;

    if (!contact.originalSource && source) {
      contact.originalSource = source;
      contact.firstTouchCampaign = campaign;
    }

    // Activity Rollups
    const marketingActions = [
      'Marketing Touch',
      'Email',
      'Webinar',
      'LinkedIn',
    ];
    if (marketingActions.includes(actionType)) {
      contact.lastMarketingActivityDate = new Date();
      contact.lastMarketingActivityType = actionType;
      contact.marketingTouchCount = (contact.marketingTouchCount || 0) + 1;
    }

    const salesActions = ['Meeting', 'Call'];
    if (salesActions.includes(actionType)) {
      contact.lastSalesActivityDate = new Date();
    }

    await this.contactRepository.save(contact);
    return contact;
  }
}
