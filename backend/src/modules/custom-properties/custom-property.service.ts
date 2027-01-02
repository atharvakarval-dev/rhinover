import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { DataSource, EntityManager, EntityTarget, Repository } from 'typeorm';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { Lead } from '../leads/entities/lead.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { OrganizationRole } from '../organizations/enums/organization-role.enum';
import { CreateCustomPropertyDto } from './dto/create-custom-property.dto';
import { CreatePropertyGroupDto } from './dto/create-property-group.dto';
import { SetCustomPropertyValuesDto } from './dto/set-custom-property-values.dto';
import { CustomProperty } from './entities/custom-property.entity';
import { PropertyGroup } from './entities/property-group.entity';
import { CustomPropertyValue } from './entities/custom-property-value.entity';
import {
  CustomPropertyCompanyValue,
  CustomPropertyContactValue,
  CustomPropertyDealValue,
  CustomPropertyLeadValue,
  CustomPropertyRecordValue,
} from './entities/custom-property-record-value.entity';
import { CustomPropertyValueHistory } from './entities/custom-property-value-history.entity';
import { PropertyValidationService } from './property-validation.service';
import {
  CustomPropertyFieldType as FieldType,
  CustomPropertyObjectType as ObjectType,
} from './custom-property.enums';

const valueEntities: Record<
  ObjectType,
  EntityTarget<CustomPropertyRecordValue>
> = {
  [ObjectType.CONTACT]: CustomPropertyContactValue,
  [ObjectType.COMPANY]: CustomPropertyCompanyValue,
  [ObjectType.DEAL]: CustomPropertyDealValue,
  [ObjectType.LEAD]: CustomPropertyLeadValue,
};

@Injectable()
export class CustomPropertyService {
  constructor(
    @InjectRepository(CustomProperty)
    private readonly propertyRepository: Repository<CustomProperty>,
    @InjectRepository(PropertyGroup)
    private readonly groupRepository: Repository<PropertyGroup>,
    @InjectRepository(CustomPropertyValue)
    private readonly valueRepository: Repository<CustomPropertyValue>,
    @InjectRepository(OrganizationUser)
    private readonly membershipRepository: Repository<OrganizationUser>,
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
    private readonly propertyValidation: PropertyValidationService,
  ) {}

  async list(objectType?: ObjectType) {
    const organizationId = this.currentUser().organizationId;
    const groups = await this.groupRepository.find({
      where: { organizationId },
      order: { position: 'ASC', name: 'ASC' },
    });
    const properties = await this.propertyRepository.find({
      where: { organizationId, ...(objectType ? { objectType } : {}) },
      order: { position: 'ASC', label: 'ASC' },
    });
    return { groups, properties };
  }

  async createGroup(dto: CreatePropertyGroupDto) {
    const user = this.currentUser();
    await this.requireSchemaAdmin(user.id, user.organizationId);
    try {
      return await this.groupRepository.save({
        organizationId: user.organizationId,
        createdBy: user.id,
        ...dto,
      });
    } catch (error) {
      if (this.isUniqueViolation(error))
        throw new ConflictException('A property group with this name exists.');
      throw error;
    }
  }

  async createProperty(dto: CreateCustomPropertyDto) {
    const user = this.currentUser();
    await this.requireSchemaAdmin(user.id, user.organizationId);
    const key = dto.key
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '_');
    if (!key || !/^[a-z][a-z0-9_]*$/.test(key))
      throw new BadRequestException('Property key must start with a letter.');
    this.validateDefinition(dto);
    if (dto.groupId) await this.ensureGroup(dto.groupId, user.organizationId);
    try {
      return await this.propertyRepository.save({
        organizationId: user.organizationId,
        createdBy: user.id,
        ...dto,
        key,
        options: dto.options ?? [],
        validation: dto.validation ?? {},
        required: dto.required ?? false,
        unique: dto.unique ?? false,
        groupId: dto.groupId ?? null,
        position: dto.position ?? 0,
      });
    } catch (error) {
      if (this.isUniqueViolation(error))
        throw new ConflictException('A property with this key already exists.');
      throw error;
    }
  }

  async values(objectType: ObjectType, recordId: number) {
    const user = this.currentUser();
    await this.ensureRecord(objectType, recordId, user.organizationId);
    const [properties, stored] = await Promise.all([
      this.propertyRepository.find({
        where: { organizationId: user.organizationId, objectType },
        order: { position: 'ASC', label: 'ASC' },
      }),
      this.readValues(objectType, user.organizationId, recordId),
    ]);
    const valueMap = new Map(stored.map((row) => [row.propertyId, row.value]));
    return {
      properties,
      values: Object.fromEntries(
        properties
          .filter((property) => valueMap.has(property.id))
          .map((property) => [property.key, valueMap.get(property.id)]),
      ),
    };
  }

  async setValues(
    objectType: ObjectType,
    recordId: number,
    dto: SetCustomPropertyValuesDto,
  ) {
    const user = this.currentUser();
    await this.ensureRecord(objectType, recordId, user.organizationId);
    await this.dataSource.transaction((manager) =>
      this.setValuesInTransaction(manager, objectType, recordId, dto.values),
    );
    return this.values(objectType, recordId);
  }

  async history(
    objectType: ObjectType,
    recordId: number,
    take = 50,
    beforeId?: number,
  ) {
    const user = this.currentUser();
    await this.ensureRecord(objectType, recordId, user.organizationId);
    if (!this.isReferentialStorageEnabled())
      return { events: [], nextBeforeId: null };
    const recordColumn = {
      [ObjectType.CONTACT]: 'history.contactId',
      [ObjectType.COMPANY]: 'history.companyId',
      [ObjectType.DEAL]: 'history.dealId',
      [ObjectType.LEAD]: 'history.leadId',
    }[objectType];
    const limit = Math.min(Math.max(Math.trunc(take) || 50, 1), 100);
    const query = this.dataSource
      .getRepository(CustomPropertyValueHistory)
      .createQueryBuilder('history')
      .where('history.organizationId = :organizationId', {
        organizationId: user.organizationId,
      })
      .andWhere('history.objectType = :objectType', { objectType })
      .andWhere(`${recordColumn} = :recordId`, { recordId })
      .orderBy('history.id', 'DESC')
      .take(limit);
    if (Number.isInteger(beforeId) && beforeId! > 0)
      query.andWhere('history.id < :beforeId', { beforeId });
    const events = await query.getMany();
    return {
      events,
      nextBeforeId:
        events.length === limit ? events[events.length - 1].id : null,
    };
  }

  async setValuesInTransaction(
    manager: EntityManager,
    objectType: ObjectType,
    recordId: number,
    values: Record<string, unknown>,
  ) {
    const user = this.currentUser();
    this.validatePayloadSize(values);
    const recordEntity = {
      [ObjectType.CONTACT]: Contact,
      [ObjectType.COMPANY]: Company,
      [ObjectType.DEAL]: Deal,
      [ObjectType.LEAD]: Lead,
    }[objectType];
    if (!recordEntity)
      throw new BadRequestException('Unsupported custom property object.');
    const record = await manager.getRepository(recordEntity).findOne({
      where: { id: recordId, organizationId: user.organizationId },
      select: ['id'] as never,
    });
    if (!record) throw new NotFoundException('Record not found.');

    const properties = await manager.getRepository(CustomProperty).find({
      where: { organizationId: user.organizationId, objectType },
    });
    const byKey = new Map(
      properties.map((property) => [property.key, property]),
    );
    for (const key of Object.keys(values)) {
      if (!byKey.has(key))
        throw new BadRequestException(`Unknown custom property: ${key}`);
    }

    const current = await this.readValuesInTransaction(
      manager,
      objectType,
      user.organizationId,
      recordId,
    );
    const existingByProperty = new Map(
      current.map((row) => [row.propertyId, row.value]),
    );
    const merged = new Map(existingByProperty);
    if (process.env.CUSTOM_PROPERTY_DB_UNIQUENESS !== 'true') {
      for (const [key, value] of Object.entries(values)) {
        const property = byKey.get(key)!;
        if (property.unique && !isEmpty(value))
          await this.ensureUnique(
            property,
            recordId,
            value,
            user.organizationId,
            manager,
          );
      }
    }

    for (const [key, value] of Object.entries(values)) {
      const property = byKey.get(key)!;
      this.propertyValidation.validate(property, value);
      if (property.fieldType === FieldType.USER && !isEmpty(value)) {
        const membership = await manager
          .getRepository(OrganizationUser)
          .findOne({
            where: {
              organizationId: user.organizationId,
              userId: value as number,
            },
            select: ['id'],
          });
        if (!membership)
          throw new BadRequestException(
            `${property.label} must be an organization user.`,
          );
      }
      merged.set(property.id, value);
    }
    for (const property of properties) {
      if (property.required && isEmpty(merged.get(property.id)))
        throw new BadRequestException(`${property.label} is required.`);
    }

    const legacyRepository = manager.getRepository(CustomPropertyValue);
    const referentialRepository = this.isReferentialStorageEnabled()
      ? this.valueRepositoryFor(manager, objectType)
      : null;
    const historyRepository = this.isReferentialStorageEnabled()
      ? manager.getRepository(CustomPropertyValueHistory)
      : null;
    try {
      for (const [key, value] of Object.entries(values)) {
        const property = byKey.get(key)!;
        const hadPreviousValue = existingByProperty.has(property.id);
        const previousValue = existingByProperty.get(property.id);
        if (value === null || value === undefined || value === '') {
          await legacyRepository.delete({
            organizationId: user.organizationId,
            objectType,
            recordId,
            propertyId: property.id,
          });
          if (referentialRepository) {
            await referentialRepository.delete({
              organizationId: user.organizationId,
              objectType,
              recordId,
              propertyId: property.id,
            });
          }
          if (hadPreviousValue && historyRepository) {
            await historyRepository.save(
              this.historyEntry(
                user.organizationId,
                user.id,
                objectType,
                recordId,
                property.id,
                previousValue,
                null,
              ),
            );
          }
        } else {
          if (!hadPreviousValue || !valuesEqual(previousValue, value)) {
            const row = {
              organizationId: user.organizationId,
              objectType,
              recordId,
              propertyId: property.id,
              value,
              createdBy: user.id,
              updatedBy: user.id,
            };
            await legacyRepository.upsert(row, [
              'organizationId',
              'objectType',
              'recordId',
              'propertyId',
            ]);
            if (referentialRepository) {
              await referentialRepository.upsert(row, [
                'organizationId',
                'recordId',
                'propertyId',
              ]);
            }
            if (historyRepository) {
              await historyRepository.save(
                this.historyEntry(
                  user.organizationId,
                  user.id,
                  objectType,
                  recordId,
                  property.id,
                  hadPreviousValue ? previousValue : null,
                  value,
                ),
              );
            }
          }
        }
      }
    } catch (error) {
      if (this.isUniqueViolation(error))
        throw new ConflictException(
          'A unique custom property already has this value.',
        );
      if (isValueTooLong(error))
        throw new BadRequestException(
          'Unique custom-property values are limited to 2000 bytes.',
        );
      throw error;
    }
  }

  async saveRecordValuesInTransaction(
    manager: EntityManager,
    objectType: ObjectType,
    recordId: number,
    values: Record<string, unknown>,
  ) {
    if (process.env.CUSTOM_PROPERTY_RECORD_WRITES !== 'true') {
      if (Object.keys(values).length > 0) {
        throw new BadRequestException(
          'Custom property values are not enabled on record writes yet.',
        );
      }
      return;
    }
    return this.setValuesInTransaction(manager, objectType, recordId, values);
  }

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user)
      throw new BadRequestException('Organization context is missing.');
    return user;
  }

  private async requireSchemaAdmin(userId: number, organizationId: number) {
    const membership = await this.membershipRepository.findOne({
      where: { userId, organizationId },
      select: ['role'],
    });
    if (membership?.role !== OrganizationRole.ADMIN) {
      throw new ForbiddenException(
        'Only organization admins can change property definitions.',
      );
    }
  }

  private validatePayloadSize(values: Record<string, unknown>) {
    const keys = Object.keys(values);
    if (keys.length > 100) {
      throw new BadRequestException(
        'A request can update at most 100 custom properties.',
      );
    }
    const serialized = JSON.stringify(values);
    if (Buffer.byteLength(serialized, 'utf8') > 256 * 1024) {
      throw new BadRequestException('Custom property payload exceeds 256 KB.');
    }
  }

  private validateDefinition(dto: CreateCustomPropertyDto) {
    const select = [FieldType.SELECT, FieldType.MULTI_SELECT].includes(
      dto.fieldType,
    );
    if (
      select &&
      (!dto.options?.length || dto.options.some((option) => !option.trim()))
    )
      throw new BadRequestException(
        'Select properties need non-empty options.',
      );
    if (!select && dto.options?.length)
      throw new BadRequestException(
        'Options are only supported for select fields.',
      );
    if (dto.options && new Set(dto.options).size !== dto.options.length)
      throw new BadRequestException('Select options must be unique.');
  }

  private async ensureGroup(id: number, organizationId: number) {
    const group = await this.groupRepository.findOne({
      where: { id, organizationId },
    });
    if (!group) throw new BadRequestException('Invalid custom property group.');
  }

  private async ensureUnique(
    property: CustomProperty,
    recordId: number,
    value: unknown,
    organizationId: number,
    manager: EntityManager,
  ) {
    const rows = await this.readValuesInTransaction(
      manager,
      property.objectType,
      organizationId,
      undefined,
    );
    if (
      rows.some(
        (row) =>
          row.propertyId === property.id &&
          row.recordId !== recordId &&
          valuesEqual(row.value, value),
      )
    )
      throw new ConflictException(`${property.label} must be unique.`);
  }

  private isReferentialStorageEnabled() {
    return process.env.CUSTOM_PROPERTY_REFERENTIAL_STORAGE === 'true';
  }

  private valueRepositoryFor(manager: EntityManager, objectType: ObjectType) {
    return manager.getRepository(valueEntities[objectType]);
  }

  private async readValues(
    objectType: ObjectType,
    organizationId: number,
    recordId: number,
  ) {
    if (!this.isReferentialStorageEnabled()) {
      return this.valueRepository.find({
        where: { organizationId, objectType, recordId },
      });
    }
    return this.dataSource.getRepository(valueEntities[objectType]).find({
      where: { organizationId, objectType, recordId },
    });
  }

  private async readValuesInTransaction(
    manager: EntityManager,
    objectType: ObjectType,
    organizationId: number,
    recordId: number | undefined,
  ) {
    const where =
      recordId === undefined
        ? { organizationId, objectType }
        : { organizationId, objectType, recordId };
    if (!this.isReferentialStorageEnabled()) {
      return manager.getRepository(CustomPropertyValue).find({ where });
    }
    return this.valueRepositoryFor(manager, objectType).find({ where });
  }

  private historyEntry(
    organizationId: number,
    userId: number,
    objectType: ObjectType,
    recordId: number,
    propertyId: number,
    oldValue: unknown,
    newValue: unknown,
  ) {
    return {
      organizationId,
      objectType,
      contactId: objectType === ObjectType.CONTACT ? recordId : null,
      companyId: objectType === ObjectType.COMPANY ? recordId : null,
      dealId: objectType === ObjectType.DEAL ? recordId : null,
      leadId: objectType === ObjectType.LEAD ? recordId : null,
      propertyId,
      oldValue,
      newValue,
      source: 'ui',
      createdBy: userId,
      updatedBy: userId,
    };
  }

  private async ensureRecord(
    objectType: ObjectType,
    recordId: number,
    organizationId: number,
  ) {
    const entity = {
      [ObjectType.CONTACT]: Contact,
      [ObjectType.COMPANY]: Company,
      [ObjectType.DEAL]: Deal,
      [ObjectType.LEAD]: Lead,
    }[objectType];
    if (!entity)
      throw new BadRequestException('Unsupported custom property object.');
    const record = await this.dataSource.getRepository(entity).findOne({
      where: { id: recordId, organizationId },
      select: ['id'],
    });
    if (!record) throw new NotFoundException('Record not found.');
  }

  private isUniqueViolation(error: unknown) {
    return (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      (error as { code: string }).code === '23505'
    );
  }
}

function isEmpty(value: unknown) {
  return value === null || value === undefined || value === '';
}

function isValueTooLong(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code: string }).code === '22001'
  );
}

function valuesEqual(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}
