import { BadRequestException } from '@nestjs/common';
import { CustomPropertyFieldType } from './custom-property.enums';
import { CustomProperty } from './entities/custom-property.entity';
import { PropertyValidationService } from './property-validation.service';

describe('PropertyValidationService', () => {
  const service = new PropertyValidationService();
  const property = (
    fieldType: CustomPropertyFieldType,
    validation: Record<string, unknown> = {},
  ) =>
    ({
      label: 'Renewal date',
      fieldType,
      validation,
      options: ['one', 'two'],
    }) as CustomProperty;

  it('accepts and rejects dates by calendar validity', () => {
    expect(() =>
      service.validate(property(CustomPropertyFieldType.DATE), '2028-02-29'),
    ).not.toThrow();
    expect(() =>
      service.validate(property(CustomPropertyFieldType.DATE), '2027-02-29'),
    ).toThrow(BadRequestException);
  });

  it('applies numeric bounds from the definition', () => {
    expect(() =>
      service.validate(
        property(CustomPropertyFieldType.NUMBER, { min: 10, max: 20 }),
        9,
      ),
    ).toThrow('below its minimum');
  });

  it('validates select values against configured options', () => {
    expect(() =>
      service.validate(property(CustomPropertyFieldType.SELECT), 'missing'),
    ).toThrow(BadRequestException);
  });
});
