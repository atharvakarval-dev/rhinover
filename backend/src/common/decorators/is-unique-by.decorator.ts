import { registerDecorator, ValidationOptions, ValidationArguments } from 'class-validator';

export function IsUniqueBy(property?: string, validationOptions?: ValidationOptions) {
    return function (object: Object, propertyName: string) {
        registerDecorator({
            name: 'isUniqueBy',
            target: object.constructor,
            propertyName: propertyName,
            constraints: [property],
            options: validationOptions,
            validator: {
                validate(value: any[], args: ValidationArguments) {
                    // 1. If value isn't an array, return false
                    if (!Array.isArray(value)) return false;

                    const [relatedPropertyName] = args.constraints;

                    // 2. Extract and Normalize values
                    const values = value.map((item) => {
                        // Extract: Use optional chaining (?.) to prevent crashes on null items
                        const val = relatedPropertyName ? item?.[relatedPropertyName] : item;

                        // Normalize: If it's a string, apply trim and lowercase
                        if (typeof val === 'string') {
                            return val.trim().toLowerCase();
                        }

                        return val;
                    });

                    // 3. Use a Set to filter out duplicates
                    const distinctValues = new Set(values);

                    // 4. Validation passes if Set size equals Array length
                    return distinctValues.size === values.length;
                },

                defaultMessage(args: ValidationArguments) {
                    const { property } = args;
                    return `${property} contains duplicate values`;
                },
            },
        });
    };
}