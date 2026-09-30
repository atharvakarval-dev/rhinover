import * as React from 'react';

import { FieldValues } from 'react-hook-form';

import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';
import { Text } from '@/components/common/text';
import { Input } from '@/components/ui/input';

interface IProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'form'> {
  form: FieldValues;
  label?: string;
  name: string;
  type?: React.HTMLInputTypeAttribute;
  icon?: React.ReactNode;
  required?: boolean;
}

export const FormTextInput: React.FC<IProps> = ({ form, label, name, type = 'text', icon = null, ...props }) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          {!!label && (
            <Text>
              {label}
              {props.required ? (
                <Text color="danger" as="span">
                  {' '}
                  *
                </Text>
              ) : null}
            </Text>
          )}
          <div className="relative my-1">
            <FormControl>
              <Input type={type} {...props} {...field} value={field.value ?? props.value ?? ''} />
            </FormControl>
            {icon && <div className="absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer px-3 py-2">{icon}</div>}
          </div>
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormTextInput;
