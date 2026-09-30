import { registerDecorator, ValidationOptions, ValidationArguments } from "class-validator";

export function IsValidRange( minProperty: string, maxProperty: string, validationOptions?: ValidationOptions) {
    return function (constructor: Function) {
        registerDecorator({
            name: 'IsValidRange',
            target: constructor,
            propertyName: undefined as any,
            constraints: [minProperty, maxProperty],
            options: validationOptions,
            validator: {
                validate(_: any, args: ValidationArguments) {
                    const [minProp, maxProp] = args.constraints;
                    const obj = args.object as any;

                    const min = obj[minProp];
                    const max = obj[maxProp];

                    if (!min || !max) return true;

                    const minValue = typeof min === 'string' ? new Date(min).getTime() : min;
                    const maxValue = typeof max === 'string' ? new Date(max).getTime() : max;

                    if (Number.isNaN(minValue) || Number.isNaN(maxValue)) return false;

                    return minValue <= maxValue;
                },
                defaultMessage(args: ValidationArguments) {
                    const [minProp, maxProp] = args.constraints;
                    return `${minProp} must be less than or equal to ${maxProp}`;
                }
            }
        });
    };
}