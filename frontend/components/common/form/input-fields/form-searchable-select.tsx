import * as React from 'react';

import { FieldValues } from 'react-hook-form';

import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';
import {
  SearchableSelect,
  SearchableSelectProps,
} from '@/components/common/searchable-select';
import { Text } from '@/components/common/text';

interface IProps extends Omit<SearchableSelectProps, 'selected' | 'onSelectionChange'> {
  form: FieldValues;
  label: string;
  name: string;
  required?: boolean;
  component?: React.ElementType;
  [key: string]: unknown;
}

export const FormSearchableSelect: React.FC<IProps> = ({
  form, label, name, component, required, ...props
}) => {
  const SelectComponent = component || SearchableSelect;

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Text>
            {label}
            {required ? (
              <Text color="danger" as="span">
                {' '}
                *
              </Text>
            ) : null}
          </Text>
          <div className="relative my-1">
            <FormControl>
              <SelectComponent
                {...props}
                selected={field.value || []}
                onSelectionChange={field.onChange}
              />
            </FormControl>
          </div>
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormSearchableSelect;
