import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';

export function IsValidRange(
  minProperty: string,
  maxProperty: string,
  validationOptions?: ValidationOptions,
) {
  return function (constructor: abstract new (...args: never[]) => object) {
    registerDecorator({
      name: 'IsValidRange',
      target: constructor,
      propertyName: '',
      constraints: [minProperty, maxProperty],
      options: validationOptions,
      validator: {
        validate(_value: unknown, args: ValidationArguments): boolean {
          const [minConstraint, maxConstraint] = args.constraints as unknown[];
          if (
            typeof minConstraint !== 'string' ||
            typeof maxConstraint !== 'string'
          ) {
            return false;
          }
          const obj = args.object as Record<string, unknown>;
          const min = obj[minConstraint];
          const max = obj[maxConstraint];

          if (
            min === undefined ||
            min === null ||
            max === undefined ||
            max === null
          ) {
            return true;
          }

          const toComparable = (value: unknown): number | null => {
            if (value instanceof Date) return value.getTime();
            if (typeof value === 'number') return value;
            if (typeof value === 'string') return new Date(value).getTime();
            return null;
          };
          const minValue = toComparable(min);
          const maxValue = toComparable(max);
          if (
            minValue === null ||
            maxValue === null ||
            Number.isNaN(minValue) ||
            Number.isNaN(maxValue)
          ) {
            return false;
          }

          return minValue <= maxValue;
        },
        defaultMessage(args: ValidationArguments) {
          const [minProp, maxProp] = args.constraints as unknown[];
          return `${String(minProp)} must be less than or equal to ${String(maxProp)}`;
        },
      },
    });
  };
}
