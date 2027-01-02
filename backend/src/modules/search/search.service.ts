import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { In, IsNull, QueryDeepPartialEntity, Repository } from 'typeorm';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { CallLog } from '../call-logs/entities/call-log.entity';
import { Product } from '../products/entities/product.entity';
import { SavedView } from './entities/saved-view.entity';
import { RecentlyViewedRecord } from './entities/recently-viewed.entity';
import { SaveViewDto } from './dto/save-view.dto';
import { BulkActionDto } from './dto/bulk-action.dto';
import { RecordTag } from './entities/record-tag.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';

interface ViewFilterRule {
  field: string;
  operator: string;
  value?: unknown;
}

interface ViewFilterGroup {
  operator: 'AND' | 'OR';
  rules: Array<ViewFilterRule | ViewFilterGroup>;
}

@Injectable()
export class SearchService {
  private readonly logger = new Logger(SearchService.name);

  constructor(
    @InjectRepository(Contact) private readonly contacts: Repository<Contact>,
    @InjectRepository(Company) private readonly companies: Repository<Company>,
    @InjectRepository(Deal) private readonly deals: Repository<Deal>,
    @InjectRepository(Lead) private readonly leads: Repository<Lead>,
    @InjectRepository(CallLog) private readonly callLogs: Repository<CallLog>,
    @InjectRepository(Product) private readonly products: Repository<Product>,
    @InjectRepository(SavedView) private readonly views: Repository<SavedView>,
    @InjectRepository(RecentlyViewedRecord)
    private readonly recent: Repository<RecentlyViewedRecord>,
    @InjectRepository(RecordTag)
    private readonly tags: Repository<RecordTag>,
    @InjectRepository(OrganizationUser)
    private readonly organizationUsers: Repository<OrganizationUser>,
    private readonly cls: ClsService,
  ) {}

  async search(rawQuery: string) {
    const user = this.user();
    const query = rawQuery.trim();
    if (query.length < 2)
      return { contacts: [], companies: [], deals: [], leads: [], callLogs: [], products: [] };
    const pattern = `%${query.replace(/[\\%_]/g, '\\$&')}%`;

    const settled = await Promise.allSettled([
      this.contacts
        .createQueryBuilder('c')
        .where('c.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere('c.deletedAt IS NULL')
        .andWhere(
          `(c.firstName ILIKE :query OR c.lastName ILIKE :query OR c.email ILIKE :query OR c.contactNumber ILIKE :query OR CONCAT(COALESCE(c.firstName, ''), ' ', COALESCE(c.lastName, '')) ILIKE :query)`,
          { query: pattern },
        )
        .select(['c.id', 'c.firstName', 'c.lastName', 'c.email'])
        .orderBy('c.firstName', 'ASC')
        .limit(8)
        .getMany(),
      this.companies
        .createQueryBuilder('c')
        .where('c.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere('c.deletedAt IS NULL')
        .andWhere('(c.name ILIKE :query OR c.domain ILIKE :query)', {
          query: pattern,
        })
        .select(['c.id', 'c.name', 'c.domain'])
        .orderBy('c.name', 'ASC')
        .limit(8)
        .getMany(),
      this.deals
        .createQueryBuilder('d')
        .where('d.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere('d.deletedAt IS NULL')
        .andWhere('d.name ILIKE :query', { query: pattern })
        .select(['d.id', 'd.name', 'd.amount', 'd.currency', 'd.updatedAt'])
        .orderBy('d.updatedAt', 'DESC')
        .limit(8)
        .getMany(),
      this.leads
        .createQueryBuilder('l')
        .where('l.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere('l.deletedAt IS NULL')
        .andWhere(
          '(l.leadName ILIKE :query OR l.firstName ILIKE :query OR l.lastName ILIKE :query OR l.email ILIKE :query OR l.companyName ILIKE :query OR l.phone ILIKE :query)',
          { query: pattern },
        )
        .select(['l.id', 'l.leadName', 'l.email', 'l.companyName', 'l.status', 'l.leadTemperature', 'l.updatedAt'])
        .orderBy('l.updatedAt', 'DESC')
        .limit(8)
        .getMany(),
      this.callLogs
        .createQueryBuilder('cl')
        .where('cl.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere('cl.deletedAt IS NULL')
        .andWhere(
          '(cl.callerName ILIKE :query OR cl.receiverName ILIKE :query OR cl.fromNumber ILIKE :query OR cl.toNumber ILIKE :query OR cl.notes ILIKE :query)',
          { query: pattern },
        )
        .select(['cl.id', 'cl.callerName', 'cl.receiverName', 'cl.fromNumber', 'cl.toNumber', 'cl.status', 'cl.type', 'cl.duration', 'cl.startTime'])
        .orderBy('cl.startTime', 'DESC')
        .limit(8)
        .getMany(),
      this.products
        .createQueryBuilder('p')
        .where('p.organizationId = :organizationId', {
          organizationId: user.organizationId,
        })
        .andWhere(
          '(p.name ILIKE :query OR p.sku ILIKE :query OR p.description ILIKE :query)',
          { query: pattern },
        )
        .select(['p.id', 'p.name', 'p.sku', 'p.unitPrice', 'p.currency', 'p.isActive', 'p.category'])
        .orderBy('p.name', 'ASC')
        .limit(8)
        .getMany(),
    ]);

    const unwrap = <T>(index: number, label: string): T[] => {
      const result = settled[index];
      if (result.status === 'fulfilled') return result.value as T[];
      this.logger.warn(`Search query failed for ${label}: ${result.reason?.message || result.reason}`);
      return [];
    };

    const contacts = unwrap<Contact>(0, 'contacts');
    const companies = unwrap<Company>(1, 'companies');
    const deals = unwrap<Deal>(2, 'deals');
    const leads = unwrap<Lead>(3, 'leads');
    const callLogs = unwrap<CallLog>(4, 'callLogs');
    const products = unwrap<Product>(5, 'products');

    // Return plain objects so the global ClassSerializerInterceptor never strips fields.
    return {
      contacts: contacts.map(({ id, firstName, lastName, email }) => ({
        id,
        firstName,
        lastName,
        email,
      })),
      companies: companies.map(({ id, name, domain }) => ({
        id,
        name,
        domain,
      })),
      deals: deals.map(({ id, name, amount, currency }) => ({
        id,
        name,
        amount,
        currency,
      })),
      leads: leads.map(({ id, leadName, email, companyName, status, leadTemperature }) => ({
        id,
        leadName,
        email,
        companyName,
        status,
        leadTemperature,
      })),
      callLogs: callLogs.map(({ id, callerName, receiverName, fromNumber, toNumber, status, type, duration }) => ({
        id,
        callerName,
        receiverName,
        fromNumber,
        toNumber,
        status,
        type,
        duration,
      })),
      products: products.map(({ id, name, sku, unitPrice, currency, isActive, category }) => ({
        id,
        name,
        sku,
        unitPrice,
        currency,
        isActive,
        category,
      })),
    };
  }

  async recordView(objectType: string, recordId: number) {
    const user = this.user();
    const records = {
      contact: this.contacts,
      company: this.companies,
      deal: this.deals,
      lead: this.leads,
      callLog: this.callLogs,
    };
    const repository = records[objectType as keyof typeof records];
    if (!repository) throw new NotFoundException('Record not found.');
    const record = await repository.findOne({
      where: {
        id: recordId,
        organizationId: user.organizationId,
        deletedAt: IsNull(),
      } as never,
      select: ['id'] as never,
    });
    if (!record) throw new NotFoundException('Record not found.');
    await this.recent.upsert(
      {
        organizationId: user.organizationId,
        userId: user.id,
        objectType,
        recordId,
        accessedAt: new Date(),
      },
      ['organizationId', 'userId', 'objectType', 'recordId'],
    );
    return { recorded: true };
  }

  async recentlyViewed() {
    const user = this.user();
    const rows = await this.recent.find({
      where: { organizationId: user.organizationId, userId: user.id },
      order: { accessedAt: 'DESC' },
      take: 20,
    });
    const resolved = await Promise.all(
      rows.map(async (row) => {
        if (row.objectType === 'contact') {
          const record = await this.contacts.findOne({
            where: {
              id: row.recordId,
              organizationId: user.organizationId,
              deletedAt: IsNull(),
            },
            select: ['id', 'firstName', 'lastName', 'email'],
          });
          return record
            ? {
                ...row,
                record: {
                  id: record.id,
                  name: `${record.firstName} ${record.lastName ?? ''}`.trim(),
                  detail: record.email,
                },
              }
            : null;
        }
        if (row.objectType === 'company') {
          const record = await this.companies.findOne({
            where: {
              id: row.recordId,
              organizationId: user.organizationId,
              deletedAt: IsNull(),
            },
            select: ['id', 'name', 'domain'],
          });
          return record
            ? {
                ...row,
                record: {
                  id: record.id,
                  name: record.name,
                  detail: record.domain,
                },
              }
            : null;
        }
        if (row.objectType === 'lead') {
          const record = await this.leads.findOne({
            where: {
              id: row.recordId,
              organizationId: user.organizationId,
              deletedAt: IsNull(),
            },
            select: ['id', 'leadName', 'email', 'companyName'],
          });
          return record
            ? {
                ...row,
                record: {
                  id: record.id,
                  name: record.leadName,
                  detail: record.companyName || record.email || 'Lead Record',
                },
              }
            : null;
        }
        if (row.objectType === 'callLog') {
          const record = await this.callLogs.findOne({
            where: {
              id: row.recordId,
              organizationId: user.organizationId,
              deletedAt: IsNull(),
            },
            select: ['id', 'callerName', 'receiverName', 'fromNumber', 'toNumber', 'type', 'status'],
          });
          return record
            ? {
                ...row,
                record: {
                  id: record.id,
                  name: `${record.type || 'Call'}: ${record.callerName || record.fromNumber || 'Caller'} → ${record.receiverName || record.toNumber || 'Receiver'}`,
                  detail: record.status || 'Call Log',
                },
              }
            : null;
        }
        const record = await this.deals.findOne({
          where: {
            id: row.recordId,
            organizationId: user.organizationId,
            deletedAt: IsNull(),
          },
          select: ['id', 'name'],
        });
        return record
          ? {
              ...row,
              record: { id: record.id, name: record.name, detail: 'Deal' },
            }
          : null;
      }),
    );
    return resolved.filter((row) => row !== null);
  }

  private getStandardViews(objectType: string) {
    if (objectType === 'lead') {
      return [
        {
          name: 'All Active Leads',
          objectType: 'lead',
          filters: {
            operator: 'AND',
            rules: [
              { field: 'converted', operator: 'equals', value: false },
              { field: 'status', operator: 'not_equals', value: 'LOST' },
            ],
          },
          columns: ['leadName', 'companyName', 'email', 'status', 'leadTemperature', 'phone'],
          sort: [{ field: 'updatedAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: true,
          isStandard: true,
          viewType: 'list',
        },
        {
          name: 'Hot Prospects',
          objectType: 'lead',
          filters: {
            operator: 'AND',
            rules: [{ field: 'leadTemperature', operator: 'equals', value: 'HOT' }],
          },
          columns: ['leadName', 'companyName', 'email', 'status', 'leadTemperature', 'score'],
          sort: [{ field: 'score', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: false,
          isStandard: true,
          viewType: 'list',
        },
        {
          name: 'New & Uncontacted',
          objectType: 'lead',
          filters: {
            operator: 'AND',
            rules: [{ field: 'status', operator: 'equals', value: 'NEW' }],
          },
          columns: ['leadName', 'companyName', 'email', 'phone', 'createdAt'],
          sort: [{ field: 'createdAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: false,
          isStandard: true,
          viewType: 'list',
        },
        {
          name: 'Converted to Deals',
          objectType: 'lead',
          filters: {
            operator: 'AND',
            rules: [{ field: 'converted', operator: 'equals', value: true }],
          },
          columns: ['leadName', 'companyName', 'email', 'status', 'updatedAt'],
          sort: [{ field: 'updatedAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: false,
          isStandard: true,
          viewType: 'list',
        },
      ];
    }
    if (objectType === 'deal') {
      return [
        {
          name: 'All Opportunities',
          objectType: 'deal',
          filters: { operator: 'AND', rules: [] },
          columns: ['name', 'amount', 'currency', 'priority', 'type', 'updatedAt'],
          sort: [{ field: 'updatedAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: true,
          isStandard: true,
          viewType: 'kanban',
        },
        {
          name: 'High Value Deals (> $10k)',
          objectType: 'deal',
          filters: {
            operator: 'AND',
            rules: [{ field: 'amount', operator: 'greater_than', value: 10000 }],
          },
          columns: ['name', 'amount', 'currency', 'priority', 'type'],
          sort: [{ field: 'amount', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: false,
          isStandard: true,
          viewType: 'list',
        },
      ];
    }
    if (objectType === 'contact') {
      return [
        {
          name: 'All Contacts',
          objectType: 'contact',
          filters: { operator: 'AND', rules: [] },
          columns: ['name', 'email', 'contactNumber', 'companyName'],
          sort: [{ field: 'updatedAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: true,
          isStandard: true,
          viewType: 'list',
        },
      ];
    }
    if (objectType === 'company') {
      return [
        {
          name: 'All Companies',
          objectType: 'company',
          filters: { operator: 'AND', rules: [] },
          columns: ['name', 'domain', 'industry', 'accountTier'],
          sort: [{ field: 'updatedAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: true,
          isStandard: true,
          viewType: 'list',
        },
      ];
    }
    if (objectType === 'callLog') {
      return [
        {
          name: 'All Calls',
          objectType: 'callLog',
          filters: { operator: 'AND', rules: [] },
          columns: ['callerName', 'receiverName', 'type', 'status', 'duration', 'createdAt'],
          sort: [{ field: 'createdAt', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: true,
          isStandard: true,
          viewType: 'list',
        },
        {
          name: 'Completed Calls',
          objectType: 'callLog',
          filters: {
            operator: 'AND',
            rules: [{ field: 'status', operator: 'equals', value: 'COMPLETED' }],
          },
          columns: ['callerName', 'receiverName', 'duration', 'notes', 'createdAt'],
          sort: [{ field: 'duration', direction: 'DESC' }],
          visibility: 'shared',
          isDefault: false,
          isStandard: true,
          viewType: 'list',
        },
      ];
    }
    return [];
  }

  async listViews(objectType?: string) {
    const user = this.user();
    if (!user || !user.organizationId || user.organizationId <= 0) {
      if (objectType) {
        return this.getStandardViews(objectType);
      }
      return [];
    }

    let existing = await this.views
      .createQueryBuilder('view')
      .where('view.organizationId = :organizationId', {
        organizationId: user.organizationId,
      })
      .andWhere('(view.createdBy = :userId OR view.visibility = :shared)', {
        userId: user.id,
        shared: 'shared',
      })
      .andWhere(objectType ? 'view.objectType = :objectType' : '1=1', {
        objectType,
      })
      .orderBy('view.isDefault', 'DESC')
      .addOrderBy('view.name', 'ASC')
      .getMany();

    if (existing.length === 0 && objectType) {
      const standards = this.getStandardViews(objectType);
      if (standards.length > 0) {
        const toCreate = standards.map((item) => ({
          ...item,
          organizationId: user.organizationId,
          createdBy: user.id,
        }));
        const created = await this.views.save(toCreate);
        existing = created;
      }
    }
    return existing;
  }

  async viewRecords(id: number, take = 25, skip = 0) {
    const user = this.user();
    const view = await this.views.findOne({
      where: [
        { id, organizationId: user.organizationId, createdBy: user.id },
        { id, organizationId: user.organizationId, visibility: 'shared' },
      ],
    });
    if (!view) throw new NotFoundException('Saved view not found.');

    const repository = (
      view.objectType === 'contact'
        ? this.contacts
        : view.objectType === 'company'
          ? this.companies
          : view.objectType === 'deal'
            ? this.deals
            : view.objectType === 'lead'
              ? this.leads
              : view.objectType === 'callLog'
                ? this.callLogs
                : null
    ) as unknown as Repository<Contact | Company | Deal | Lead | CallLog> | null;
    if (!repository)
      throw new BadRequestException('Unsupported saved view object type.');

    const fields: Record<string, string> = {
      id: 'record.id',
      name:
        view.objectType === 'contact'
          ? "CONCAT(record.firstName, ' ', COALESCE(record.lastName, ''))"
          : view.objectType === 'lead'
            ? 'record.leadName'
            : view.objectType === 'callLog'
              ? "CONCAT(COALESCE(record.callerName, record.fromNumber), ' → ', COALESCE(record.receiverName, record.toNumber))"
              : 'record.name',
      firstName: view.objectType === 'contact' ? 'record.firstName' : '',
      lastName: view.objectType === 'contact' ? 'record.lastName' : '',
      email: ['contact', 'lead'].includes(view.objectType) ? 'record.email' : '',
      contactNumber: view.objectType === 'contact' ? 'record.contactNumber' : '',
      phone: view.objectType === 'lead' ? 'record.phone' : '',
      companyName:
        view.objectType === 'contact'
          ? 'record.companyName'
          : view.objectType === 'lead'
            ? 'record.companyName'
            : '',
      domain: view.objectType === 'company' ? 'record.domain' : '',
      currency: view.objectType === 'deal' ? 'record.currency' : '',
      ownerId: 'record.ownerId',
      amount: view.objectType === 'deal' ? 'record.amount' : '',
      industry: ['company', 'lead'].includes(view.objectType) ? 'record.industry' : '',
      leadName: view.objectType === 'lead' ? 'record.leadName' : '',
      status: ['lead', 'callLog'].includes(view.objectType) ? 'record.status' : '',
      leadTemperature: view.objectType === 'lead' ? 'record.leadTemperature' : '',
      score: view.objectType === 'lead' ? 'record.score' : '',
      source: view.objectType === 'lead' ? 'record.source' : '',
      territory: view.objectType === 'lead' ? 'record.territory' : '',
      converted: view.objectType === 'lead' ? 'record.converted' : '',
      callerName: view.objectType === 'callLog' ? 'record.callerName' : '',
      receiverName: view.objectType === 'callLog' ? 'record.receiverName' : '',
      fromNumber: view.objectType === 'callLog' ? 'record.fromNumber' : '',
      toNumber: view.objectType === 'callLog' ? 'record.toNumber' : '',
      type: ['deal', 'callLog'].includes(view.objectType) ? 'record.type' : '',
      duration: view.objectType === 'callLog' ? 'record.duration' : '',
      notes: view.objectType === 'callLog' ? 'record.notes' : '',
      agentId: view.objectType === 'callLog' ? 'record.agentId' : '',
      priority: view.objectType === 'deal' ? 'record.priority' : '',
      createdAt: 'record.createdAt',
      updatedAt: 'record.updatedAt',
    };
    const query = repository
      .createQueryBuilder('record')
      .where('record.organizationId = :organizationId', {
        organizationId: user.organizationId,
      })
      .andWhere('record.deletedAt IS NULL');
    let filterIndex = 0;
    const compile = (
      group: ViewFilterGroup,
    ): { sql: string; parameters: Record<string, unknown> } => {
      if (
        !group ||
        !['AND', 'OR'].includes(group.operator) ||
        !Array.isArray(group.rules)
      ) {
        throw new BadRequestException('Saved view filters are malformed.');
      }
      const clauses: string[] = [];
      const parameters: Record<string, unknown> = {};
      for (const rule of group.rules) {
        if ('rules' in rule) {
          const nested = compile(rule);
          if (nested.sql) clauses.push(`(${nested.sql})`);
          Object.assign(parameters, nested.parameters);
          continue;
        }
        const field = fields[rule.field];
        if (!field)
          throw new BadRequestException(
            `Unsupported saved view field: ${rule.field}`,
          );
        if (rule.operator === 'is_empty')
          clauses.push(`(${field} IS NULL OR CAST(${field} AS TEXT) = '')`);
        else if (rule.operator === 'is_not_empty')
          clauses.push(
            `(${field} IS NOT NULL AND CAST(${field} AS TEXT) <> '')`,
          );
        else {
          const parameter = `viewFilter${filterIndex++}`;
          const comparison: Record<string, string> = {
            equals: '=',
            not_equals: '<>',
            greater_than: '>',
            less_than: '<',
          };
          if (
            rule.operator === 'contains' ||
            rule.operator === 'not_contains'
          ) {
            clauses.push(
              `CAST(${field} AS TEXT) ${rule.operator === 'contains' ? 'ILIKE' : 'NOT ILIKE'} :${parameter}`,
            );
            const textValue = typeof rule.value === 'string' ? rule.value : '';
            parameters[parameter] = `%${textValue.replace(/[\\%_]/g, '\\$&')}%`;
          } else if (comparison[rule.operator]) {
            if (rule.field === 'converted') {
              const boolVal = rule.value === true || rule.value === 'true' || rule.value === 1 || rule.value === '1';
              clauses.push(`${field} ${comparison[rule.operator]} :${parameter}`);
              parameters[parameter] = boolVal;
            } else if (['id', 'ownerId', 'amount', 'score', 'duration', 'agentId'].includes(rule.field)) {
              clauses.push(`${field} ${comparison[rule.operator]} :${parameter}`);
              const numberValue = Number(rule.value);
              if (!Number.isFinite(numberValue)) {
                throw new BadRequestException(
                  'Numeric filters need a numeric value.',
                );
              }
              parameters[parameter] = numberValue;
            } else if (['createdAt', 'updatedAt'].includes(rule.field)) {
              clauses.push(`${field} ${comparison[rule.operator]} :${parameter}`);
              const dateText = typeof rule.value === 'string' ? rule.value : '';
              const dateValue = new Date(dateText);
              if (Number.isNaN(dateValue.getTime())) {
                throw new BadRequestException(
                  'Date filters need a valid date.',
                );
              }
              parameters[parameter] = dateValue;
            } else {
              clauses.push(`${field} ${comparison[rule.operator]} :${parameter}`);
              parameters[parameter] = rule.value;
            }
          } else {
            throw new BadRequestException(
              `Unsupported saved view operator: ${rule.operator}`,
            );
          }
        }
      }
      return { sql: clauses.join(` ${group.operator} `), parameters };
    };
    if (Object.keys(view.filters ?? {}).length > 0) {
      const filter = compile(view.filters as unknown as ViewFilterGroup);
      if (filter.sql) query.andWhere(`(${filter.sql})`, filter.parameters);
    }

    const sort = view.sort?.[0];
    if (
      sort &&
      fields[sort.field] &&
      ['ASC', 'DESC'].includes(sort.direction)
    ) {
      query.orderBy(fields[sort.field], sort.direction);
    } else {
      query.orderBy('record.updatedAt', 'DESC');
    }
    const pageSize = Math.min(Math.max(Math.trunc(take) || 25, 1), 100);
    const offset = Math.max(Math.trunc(skip) || 0, 0);
    const [records, total] = await query
      .take(pageSize)
      .skip(offset)
      .getManyAndCount();
    const tags = records.length
      ? await this.tags.find({
          where: {
            organizationId: user.organizationId,
            objectType: view.objectType,
            recordId: In(records.map((record) => record.id)),
          },
        })
      : [];
    const recordsWithTags = records.map((record) => ({
      ...record,
      tags: tags
        .filter((tag) => tag.recordId === record.id)
        .map((tag) => tag.tag),
    }));
    return {
      records: recordsWithTags,
      total,
      take: pageSize,
      skip: offset,
      columns: view.columns,
    };
  }

  async saveView(dto: SaveViewDto, id?: number) {
    const user = this.user();
    if (dto.isDefault)
      await this.views.update(
        {
          organizationId: user.organizationId,
          createdBy: user.id,
          objectType: dto.objectType,
          isDefault: true,
        },
        { isDefault: false },
      );
    let view = id
      ? await this.views.findOne({
          where: {
            id,
            organizationId: user.organizationId,
            createdBy: user.id,
          },
        })
      : null;
    if (id && !view) throw new NotFoundException('Saved view not found.');
    view = this.views.create({
      ...view,
      ...dto,
      columns: dto.columns ?? [],
      sort: dto.sort ?? [],
      visibility: dto.visibility ?? 'private',
      viewType: dto.viewType ?? 'list',
      isStandard: dto.isStandard ?? false,
      organizationId: user.organizationId,
      createdBy: user.id,
    });
    return this.views.save(view);
  }

  async deleteView(id: number) {
    const user = this.user();
    const result = await this.views.delete({
      id,
      organizationId: user.organizationId,
      createdBy: user.id,
    });
    if (!result.affected) throw new NotFoundException('Saved view not found.');
    return { deleted: true };
  }

  async bulkAction(objectType: string, dto: BulkActionDto) {
    const user = this.user();
    if (!['contact', 'company', 'deal', 'lead', 'callLog'].includes(objectType)) {
      throw new BadRequestException('Unsupported record type.');
    }
    const ids = [...new Set(dto.ids)];
    const where = {
      id: In(ids),
      organizationId: user.organizationId,
      deletedAt: IsNull(),
    };
    const repository =
      objectType === 'contact'
        ? this.contacts
        : objectType === 'company'
          ? this.companies
          : objectType === 'deal'
            ? this.deals
            : objectType === 'lead'
              ? this.leads
              : this.callLogs;
    const count = await (repository as any).count({ where: where as never });
    if (count !== ids.length) {
      throw new NotFoundException('One or more records were not found.');
    }

    if (dto.action === 'assign') {
      if (!dto.ownerId) throw new BadRequestException('An owner is required.');
      const membership = await this.organizationUsers.exist({
        where: { userId: dto.ownerId, organizationId: user.organizationId },
      });
      if (!membership) {
        throw new BadRequestException('Owner is not in this organization.');
      }
      const assignField = objectType === 'callLog' ? { agentId: dto.ownerId } : { ownerId: dto.ownerId };
      const result = await (repository as any).update(
        where as never,
        assignField as never,
      );
      return { updated: result.affected ?? 0 };
    }

    if (dto.action === 'update') {
      if (!dto.field || dto.value === undefined) {
        throw new BadRequestException(
          'A supported field and value are required.',
        );
      }
      const contactFields: Record<
        string,
        (value: string) => QueryDeepPartialEntity<Contact>
      > = {
        contactStatus: (value) => ({ contactStatus: value }),
        jobTitle: (value) => ({ jobTitle: value }),
        department: (value) => ({ department: value }),
        city: (value) => ({ city: value }),
        state: (value) => ({ state: value }),
        country: (value) => ({ country: value }),
      };
      const companyFields: Record<
        string,
        (value: string) => QueryDeepPartialEntity<Company>
      > = {
        industry: (value) => ({ industry: value }),
        accountTier: (value) => ({ accountTier: value }),
        accountStatus: (value) => ({ accountStatus: value }),
        targetSegment: (value) => ({ targetSegment: value }),
      };
      const dealFields: Record<
        string,
        (value: string) => QueryDeepPartialEntity<Deal>
      > = {
        priority: (value) => ({ priority: value }),
        type: (value) => ({ type: value }),
        nextStep: (value) => ({ nextStep: value }),
      };
      const leadFields: Record<
        string,
        (value: string) => QueryDeepPartialEntity<Lead>
      > = {
        status: (value) => ({ status: value as any }),
        leadTemperature: (value) => ({ leadTemperature: value as any }),
        industry: (value) => ({ industry: value }),
        territory: (value) => ({ territory: value }),
        source: (value) => ({ source: value }),
      };
      const callLogFields: Record<
        string,
        (value: string) => QueryDeepPartialEntity<CallLog>
      > = {
        status: (value) => ({ status: value as any }),
        type: (value) => ({ type: value as any }),
      };

      const partialEntity =
        objectType === 'contact'
          ? contactFields[dto.field]?.(dto.value)
          : objectType === 'company'
            ? companyFields[dto.field]?.(dto.value)
            : objectType === 'deal'
              ? dealFields[dto.field]?.(dto.value)
              : objectType === 'lead'
                ? leadFields[dto.field]?.(dto.value)
                : callLogFields[dto.field]?.(dto.value);

      if (!partialEntity) {
        this.rejectUnsupportedField();
      }

      const result = await (repository as any).update(where, partialEntity);
      return { updated: result.affected ?? 0 };
    }

    if (dto.action === 'delete') {
      const result = await (repository as any).softDelete({
        id: In(ids),
        organizationId: user.organizationId,
      } as never);
      return { deleted: result.affected ?? 0 };
    }

    if (!dto.tag?.trim()) throw new BadRequestException('A tag is required.');
    const tag = dto.tag.trim();
    if (dto.tagOperation === 'remove') {
      const result = await this.tags.delete({
        organizationId: user.organizationId,
        objectType,
        recordId: In(ids),
        tag,
      });
      return { updated: result.affected ?? 0 };
    }
    await this.tags.upsert(
      ids.map((recordId) => ({
        organizationId: user.organizationId,
        objectType,
        recordId,
        tag,
        createdBy: user.id,
      })),
      ['organizationId', 'objectType', 'recordId', 'tag'],
    );
    return { updated: ids.length };
  }

  private rejectUnsupportedField(): never {
    throw new BadRequestException('This field cannot be changed in bulk.');
  }

  private user() {
    return this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
  }
}
