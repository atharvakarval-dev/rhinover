import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ClsService } from 'nestjs-cls';
import { DataSource, Repository } from 'typeorm';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { Company } from '../companies/entities/company.entity';
import { Contact } from '../contacts/entities/contact.entity';
import { Deal } from '../deals/entities/deal.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { CreateCustomPropertyDto } from './dto/create-custom-property.dto';
import { CreatePropertyGroupDto } from './dto/create-property-group.dto';
import { SetCustomPropertyValuesDto } from './dto/set-custom-property-values.dto';
import { CustomProperty } from './entities/custom-property.entity';
import { PropertyGroup } from './entities/property-group.entity';
import { CustomPropertyValue } from './entities/custom-property-value.entity';
import {
  CustomPropertyFieldType as FieldType,
  CustomPropertyObjectType as ObjectType,
} from './custom-property.enums';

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
      this.valueRepository.find({
        where: { organizationId: user.organizationId, objectType, recordId },
      }),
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
    const properties = await this.propertyRepository.find({
      where: { organizationId: user.organizationId, objectType },
    });
    const byKey = new Map(
      properties.map((property) => [property.key, property]),
    );
    for (const key of Object.keys(dto.values)) {
      if (!byKey.has(key))
        throw new BadRequestException(`Unknown custom property: ${key}`);
    }

    const current = await this.valueRepository.find({
      where: { organizationId: user.organizationId, objectType, recordId },
    });
    const merged = new Map(current.map((row) => [row.propertyId, row.value]));
    for (const [key, value] of Object.entries(dto.values)) {
      const property = byKey.get(key)!;
      this.validateValue(property, value);
      if (property.fieldType === FieldType.USER && !isEmpty(value)) {
        const membership = await this.membershipRepository.findOne({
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

    for (const [key, value] of Object.entries(dto.values)) {
      const property = byKey.get(key)!;
      if (property.unique && !isEmpty(value))
        await this.ensureUnique(property, recordId, value, user.organizationId);
    }

    await this.dataSource.transaction(async (manager) => {
      const repository = manager.getRepository(CustomPropertyValue);
      for (const [key, value] of Object.entries(dto.values)) {
        const property = byKey.get(key)!;
        if (value === null || value === undefined || value === '') {
          await repository.delete({
            organizationId: user.organizationId,
            objectType,
            recordId,
            propertyId: property.id,
          });
        } else {
          await repository.save({
            organizationId: user.organizationId,
            objectType,
            recordId,
            propertyId: property.id,
            value,
            createdBy: user.id,
            updatedBy: user.id,
          });
        }
      }
    });
    return this.values(objectType, recordId);
  }

  private currentUser(): CurrentUserContext {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    if (!user)
      throw new BadRequestException('Organization context is missing.');
    return user;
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
  }

  private validateValue(property: CustomProperty, value: unknown) {
    if (isEmpty(value)) return;
    const validation = property.validation ?? {};
    switch (property.fieldType) {
      case FieldType.NUMBER:
      case FieldType.CURRENCY:
        if (typeof value !== 'number' || !Number.isFinite(value))
          throw new BadRequestException(`${property.label} must be a number.`);
        this.checkBounds(property, value, validation);
        break;
      case FieldType.DATE:
        if (typeof value !== 'string' || Number.isNaN(Date.parse(value)))
          throw new BadRequestException(
            `${property.label} must be a valid date.`,
          );
        break;
      case FieldType.BOOLEAN:
        if (typeof value !== 'boolean')
          throw new BadRequestException(
            `${property.label} must be true or false.`,
          );
        break;
      case FieldType.USER: {
        if (typeof value !== 'number' || !Number.isInteger(value))
          throw new BadRequestException(
            `${property.label} must be a valid user.`,
          );
        break;
      }
      case FieldType.SELECT:
        if (typeof value !== 'string' || !property.options.includes(value))
          throw new BadRequestException(
            `${property.label} has an invalid option.`,
          );
        break;
      case FieldType.MULTI_SELECT:
        if (
          !Array.isArray(value) ||
          value.some(
            (item) =>
              typeof item !== 'string' || !property.options.includes(item),
          )
        )
          throw new BadRequestException(
            `${property.label} has an invalid option.`,
          );
        break;
      case FieldType.URL:
        if (typeof value !== 'string' || !isValidUrl(value))
          throw new BadRequestException(
            `${property.label} must be a valid URL.`,
          );
        this.checkText(property, value, validation);
        break;
      case FieldType.TEXT:
        if (typeof value !== 'string')
          throw new BadRequestException(`${property.label} must be text.`);
        this.checkText(property, value, validation);
        break;
    }
  }

  private checkBounds(
    property: CustomProperty,
    value: number,
    validation: Record<string, unknown>,
  ) {
    if (typeof validation.min === 'number' && value < validation.min)
      throw new BadRequestException(`${property.label} is below its minimum.`);
    if (typeof validation.max === 'number' && value > validation.max)
      throw new BadRequestException(`${property.label} exceeds its maximum.`);
  }

  private checkText(
    property: CustomProperty,
    value: string,
    validation: Record<string, unknown>,
  ) {
    if (
      typeof validation.minLength === 'number' &&
      value.length < validation.minLength
    )
      throw new BadRequestException(`${property.label} is too short.`);
    if (
      typeof validation.maxLength === 'number' &&
      value.length > validation.maxLength
    )
      throw new BadRequestException(`${property.label} is too long.`);
    if (typeof validation.pattern === 'string') {
      try {
        if (!new RegExp(validation.pattern).test(value))
          throw new BadRequestException(
            `${property.label} has an invalid format.`,
          );
      } catch (error) {
        if (error instanceof BadRequestException) throw error;
        throw new BadRequestException(
          'Property validation pattern is invalid.',
        );
      }
    }
  }

  private async ensureUnique(
    property: CustomProperty,
    recordId: number,
    value: unknown,
    organizationId: number,
  ) {
    const rows = await this.valueRepository.find({
      where: {
        organizationId,
        objectType: property.objectType,
        propertyId: property.id,
      },
      select: ['recordId', 'value'],
    });
    if (
      rows.some(
        (row) => row.recordId !== recordId && valuesEqual(row.value, value),
      )
    )
      throw new ConflictException(`${property.label} must be unique.`);
  }

  private async ensureGroup(id: number, organizationId: number) {
    const group = await this.groupRepository.findOne({
      where: { id, organizationId },
    });
    if (!group) throw new BadRequestException('Invalid custom property group.');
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

function valuesEqual(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
