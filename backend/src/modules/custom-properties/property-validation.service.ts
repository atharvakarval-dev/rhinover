import { BadRequestException, Injectable } from '@nestjs/common';
import { CustomProperty } from './entities/custom-property.entity';
import { CustomPropertyFieldType as FieldType } from './custom-property.enums';

type ValueHandler = (property: CustomProperty, value: unknown) => void;

@Injectable()
export class PropertyValidationService {
  private readonly handlers = new Map<FieldType, ValueHandler>([
    [FieldType.NUMBER, (property, value) => this.number(property, value)],
    [FieldType.CURRENCY, (property, value) => this.number(property, value)],
    [FieldType.DATE, (property, value) => this.date(property, value)],
    [FieldType.BOOLEAN, (property, value) => this.boolean(property, value)],
    [FieldType.USER, (property, value) => this.user(property, value)],
    [FieldType.SELECT, (property, value) => this.select(property, value)],
    [
      FieldType.MULTI_SELECT,
      (property, value) => this.multiSelect(property, value),
    ],
    [FieldType.URL, (property, value) => this.url(property, value)],
    [FieldType.TEXT, (property, value) => this.text(property, value)],
  ]);

  validate(property: CustomProperty, value: unknown) {
    if (isEmpty(value)) return;
    const handler = this.handlers.get(property.fieldType);
    if (!handler)
      throw new BadRequestException(
        `Unsupported custom property type: ${property.fieldType}.`,
      );
    handler(property, value);
  }

  private number(property: CustomProperty, value: unknown) {
    if (typeof value !== 'number' || !Number.isFinite(value))
      throw new BadRequestException(`${property.label} must be a number.`);
    const validation = property.validation ?? {};
    if (typeof validation.min === 'number' && value < validation.min)
      throw new BadRequestException(`${property.label} is below its minimum.`);
    if (typeof validation.max === 'number' && value > validation.max)
      throw new BadRequestException(`${property.label} exceeds its maximum.`);
  }

  private date(property: CustomProperty, value: unknown) {
    if (
      typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      !isCalendarDate(value)
    )
      throw new BadRequestException(`${property.label} must be a valid date.`);
  }

  private boolean(property: CustomProperty, value: unknown) {
    if (typeof value !== 'boolean')
      throw new BadRequestException(`${property.label} must be true or false.`);
  }

  private user(property: CustomProperty, value: unknown) {
    if (typeof value !== 'number' || !Number.isInteger(value))
      throw new BadRequestException(`${property.label} must be a valid user.`);
  }

  private select(property: CustomProperty, value: unknown) {
    if (typeof value !== 'string' || !property.options.includes(value))
      throw new BadRequestException(`${property.label} has an invalid option.`);
  }

  private multiSelect(property: CustomProperty, value: unknown) {
    if (
      !Array.isArray(value) ||
      value.some(
        (item) => typeof item !== 'string' || !property.options.includes(item),
      )
    )
      throw new BadRequestException(`${property.label} has an invalid option.`);
  }

  private url(property: CustomProperty, value: unknown) {
    if (typeof value !== 'string' || !isValidUrl(value))
      throw new BadRequestException(`${property.label} must be a valid URL.`);
    this.text(property, value);
  }

  private text(property: CustomProperty, value: unknown) {
    if (typeof value !== 'string')
      throw new BadRequestException(`${property.label} must be text.`);
    if (value.length > 10000)
      throw new BadRequestException(
        `${property.label} exceeds the 10000 character limit.`,
      );
    const validation = property.validation ?? {};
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
      if (validation.pattern.length > 256)
        throw new BadRequestException(
          'Property validation pattern is too long.',
        );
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
}

function isEmpty(value: unknown) {
  return value === null || value === undefined || value === '';
}

function isCalendarDate(value: string) {
  const date = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function isValidUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
