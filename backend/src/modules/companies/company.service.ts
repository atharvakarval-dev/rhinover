import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ILike, In, IsNull, Not, Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Company } from './entities/company.entity';
import { Deal } from '../deals/entities/deal.entity';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from 'src/common/interfaces/current-user-context.interface';
import { ListCompanyDto } from './dto/list-company.dto';
import { SearchCompanyDto } from './dto/search-company.dto';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CustomPropertyService } from '../custom-properties/custom-property.service';
import { CustomPropertyObjectType } from '../custom-properties/custom-property.enums';

@Injectable()
export class CompanyService {
  constructor(
    @InjectRepository(Company)
    private companyRepository: Repository<Company>,
    @InjectRepository(Deal)
    private readonly dealRepository: Repository<Deal>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUserRepository: Repository<OrganizationUser>,
    private readonly cls: ClsService,
    private readonly dataSource: DataSource,
    private readonly customPropertyService: CustomPropertyService,
  ) {}

  async create(createCompanyParams: CreateCompanyDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues = {}, ...companyParams } = createCompanyParams;
    companyParams.domain = companyParams.domain.toLowerCase();
    companyParams.name = companyParams.name.trim();
    if (!companyParams.name) throw new BadRequestException('Enter a company name.');
    await this.validateOwner(companyParams.ownerId, currentUser.organizationId);
    const company = await this.dataSource.transaction(async (manager) => {
      // Serialize simultaneous creates for the same workspace and domain/name.
      await manager.query('SELECT pg_advisory_xact_lock($1, hashtext($2))',
        [currentUser.organizationId, companyParams.domain]);
      await manager.query('SELECT pg_advisory_xact_lock($1, hashtext($2))',
        [currentUser.organizationId, `name:${companyParams.name.toLowerCase()}`]);
      if (await manager.getRepository(Company).existsBy({
        organizationId: currentUser.organizationId,
        domain: ILike(companyParams.domain),
        deletedAt: IsNull(),
      })) {
        throw new ConflictException('A company with this domain already exists.');
      }
      if (await manager.getRepository(Company).existsBy({
        organizationId: currentUser.organizationId,
        name: ILike(companyParams.name),
        deletedAt: IsNull(),
      })) {
        throw new ConflictException('A company with this name already exists.');
      }
      const savedCompany = await manager.getRepository(Company).save({
        ...companyParams,
        organizationId: currentUser.organizationId,
      });
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.COMPANY,
        savedCompany.id,
        customValues,
      );
      return savedCompany;
    });
    return { message: 'Company has been created successfully.', company };
  }

  async search(params: SearchCompanyDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query } = params.filter || {};
    const filter = {
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
      ...(query && { name: ILike(`%${query}%`) }),
    };
    const [companies, total] = await this.companyRepository.findAndCount({
      where: filter,
      take: params.take,
      skip: params.skip,
      order: { name: 'ASC' },
    });

    return { companies, total };
  }

  async findAll(params: ListCompanyDto) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { query, ownerId, archived } = params.filter || {};
    const showArchived =
      archived === true || archived === 'true' || archived === '1';
    const qb = this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect('company.owner', 'owner')
      .where('company.organizationId = :organizationId', {
        organizationId: currentUser.organizationId,
      });

    if (showArchived) {
      qb.withDeleted().andWhere('company.deletedAt IS NOT NULL');
    } else {
      qb.andWhere('company.deletedAt IS NULL');
    }

    if (ownerId) {
      qb.andWhere('company.ownerId = :ownerId', { ownerId });
    }
    const term = query?.trim();
    if (term) {
      qb.andWhere('(company.name ILIKE :term OR company.domain ILIKE :term)', {
        term: `%${term}%`,
      });
    }

    qb.orderBy('company.createdAt', 'DESC')
      .take(params.take)
      .skip(params.skip);

    const [companies, total] = await qb.getManyAndCount();
    return { companies, total };
  }

  async findOne(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const company = await this.companyRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
      relations: ['owner'],
    });
    if (!company) throw new NotFoundException('Company not found.');
    return company;
  }

  async findById(id: number): Promise<Company> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const company = await this.companyRepository.findOne({
      where: {
        id,
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    if (!company) throw new NotFoundException('Company not found.');
    return company;
  }

  async update(id: number, updateCompanyParams: UpdateCompanyDto) {
    const company = await this.findById(id);
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const { customValues = {}, ...companyParams } = updateCompanyParams;
    if (companyParams.ownerId !== undefined) {
      await this.validateOwner(
        companyParams.ownerId,
        currentUser.organizationId,
      );
    }
    if (companyParams.name !== undefined) {
      companyParams.name = companyParams.name.trim();
      if (!companyParams.name) throw new BadRequestException('Enter a company name.');
    }
    if (companyParams.domain !== undefined) {
      companyParams.domain = companyParams.domain.toLowerCase();
    }
    await this.dataSource.transaction(async (manager) => {
      const repo = manager.getRepository(Company);
      if (companyParams.domain) {
        await manager.query('SELECT pg_advisory_xact_lock($1, hashtext($2))',
          [currentUser.organizationId, companyParams.domain]);
        if (await repo.existsBy({
          organizationId: currentUser.organizationId,
          id: Not(company.id),
          domain: ILike(companyParams.domain),
          deletedAt: IsNull(),
        })) {
          throw new ConflictException('A company with this domain already exists.');
        }
      }
      if (companyParams.name) {
        await manager.query('SELECT pg_advisory_xact_lock($1, hashtext($2))',
          [currentUser.organizationId, `name:${companyParams.name.toLowerCase()}`]);
        if (await repo.existsBy({
          organizationId: currentUser.organizationId,
          id: Not(company.id),
          name: ILike(companyParams.name),
          deletedAt: IsNull(),
        })) {
          throw new ConflictException('A company with this name already exists.');
        }
      }
      Object.assign(company, companyParams);
      await repo.save(company);
      await this.customPropertyService.saveRecordValuesInTransaction(
        manager,
        CustomPropertyObjectType.COMPANY,
        company.id,
        customValues,
      );
    });
    return { message: 'Company has been updated successfully.' };
  }

  async remove(id: number) {
    const company = await this.findById(id);
    await this.companyRepository.softRemove(company);
    return { message: 'Company has been archived.' };
  }

  async restore(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const company = await this.companyRepository.findOne({
      where: { id, organizationId: currentUser.organizationId },
      withDeleted: true,
      select: ['id', 'deletedAt'],
    });
    if (!company) throw new NotFoundException('Company not found.');
    if (company.deletedAt) {
      await this.companyRepository.restore({
        id,
        organizationId: currentUser.organizationId,
      });
    }
    return { message: 'Company has been restored.' };
  }

  private async validateOwner(
    ownerId: number | undefined,
    organizationId: number,
  ) {
    if (ownerId === undefined) return;
    const membership = await this.organizationUserRepository.findOne({
      where: { userId: ownerId, organizationId },
    });
    if (!membership) throw new BadRequestException('Invalid company owner.');
  }

  async isValidIds(ids: number[]): Promise<boolean> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const count = await this.companyRepository.count({
      where: {
        id: In(ids),
        organizationId: currentUser.organizationId,
        deletedAt: IsNull(),
      },
    });
    return count === ids.length;
  }

  async findByIds(ids: number[]): Promise<Company[]> {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const companies = await this.companyRepository.findBy({
      id: In(ids),
      organizationId: currentUser.organizationId,
      deletedAt: IsNull(),
    });
    return companies;
  }

  async getAccountRollup(id: number) {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    const companyWithContacts = await this.companyRepository
      .createQueryBuilder('company')
      .leftJoinAndSelect(
        'company.contacts',
        'contact',
        'contact.organizationId = company.organizationId AND contact.deletedAt IS NULL',
      )
      .where('company.id = :id', { id })
      .andWhere('company.deletedAt IS NULL')
      .andWhere('company.organizationId = :orgId', {
        orgId: currentUser.organizationId,
      })
      .getOne();

    if (!companyWithContacts) throw new NotFoundException('Company not found.');

    const contacts = companyWithContacts.contacts || [];
    const associatedContactCount = contacts.length;
    const totalMarketingTouches = contacts.reduce(
      (sum, c) => sum + (c.marketingTouchCount || 0),
      0,
    );

    const engagedContactCount = contacts.filter(
      (c) => c.marketingTouchCount > 0 || c.lastSalesActivityDate,
    ).length;

    // Last touch across the whole account: the most recent marketing or
    // sales activity on any contact at this company.
    const activityDates = contacts
      .flatMap((c) => [c.lastMarketingActivityDate, c.lastSalesActivityDate])
      .filter((d): d is Date => d instanceof Date);
    const lastActivityDate =
      activityDates.length > 0
        ? new Date(Math.max(...activityDates.map((d) => d.getTime())))
        : null;

    // All deals associated with this company (open + closed), lightest
    // shape first; the UI decides what counts as "open".
    const deals = await this.dealRepository
      .createQueryBuilder('deal')
      .innerJoin('deal.dealCompanies', 'dealCompany')
      .leftJoinAndSelect('deal.stage', 'stage')
      .where('dealCompany.companyId = :companyId', { companyId: id })
      .andWhere('deal.deletedAt IS NULL')
      .andWhere('deal.organizationId = :orgId', {
        orgId: currentUser.organizationId,
      })
      .orderBy('deal.updatedAt', 'DESC')
      .getMany();

    return {
      companyId: id,
      associatedContactCount,
      engagedContactCount,
      totalMarketingTouches,
      lastActivityDate,
      deals: deals.map((deal) => ({
        id: deal.id,
        name: deal.name,
        amount: deal.amount,
        currency: deal.currency,
        closeDate: deal.closeDate,
        stageName: deal.stage?.name ?? null,
        stageProbability: deal.stage?.probability ?? null,
        updatedAt: deal.updatedAt,
      })),
    };
  }
}
