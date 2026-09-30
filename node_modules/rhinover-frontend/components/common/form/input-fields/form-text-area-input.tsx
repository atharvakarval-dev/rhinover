import React from 'react';

import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';

import { FieldValues } from 'react-hook-form';

import { Textarea } from '@/components/ui/textarea';
import { Text } from '@/components/common/text';

interface IProps extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'form'> {
  form: FieldValues;
  label: string;
  name: string;
  required?: boolean;
  rows?: number;
}

export const FormTextAreaInput: React.FC<IProps> = ({ form, label, name, rows = 3, ...props }) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Text>
            {label}
            {props.required ? (
              <Text variant="caption" color="danger" as="sup">
                {' '}
                *
              </Text>
            ) : null}
          </Text>
          <div className="relative my-1">
            <FormControl>
              <Textarea className="resize-none" {...props} {...field} rows={rows} value={field.value ?? ''} />
            </FormControl>
          </div>
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormTextAreaInput;
