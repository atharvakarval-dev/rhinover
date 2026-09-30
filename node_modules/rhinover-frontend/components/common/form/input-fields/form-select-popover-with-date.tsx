import React from 'react';

import { FieldValues } from 'react-hook-form';

import { FormField, FormItem, FormMessage } from '@/components/common/form';
import { SearchableSelectPanelProps } from '@/components/common/searchable-select-panel';

import SelectPopoverWithDate from '../../input-fields/select-popover-with-date';

interface FormSelectPopoverWithDateProps extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  form: FieldValues;
  label: string;
  name: string;
  required?: boolean;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
}

export const FormSelectPopoverWithDate = (
  {
    form, name, className, ...props
  }: FormSelectPopoverWithDateProps
) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem className={className}>
        <SelectPopoverWithDate
          value={field.value}
          onChange={field.onChange}
          {...props}
        />
        <FormMessage className="text-xs text-destructive" />
      </FormItem>
    )}
  />
);

export default FormSelectPopoverWithDate;
