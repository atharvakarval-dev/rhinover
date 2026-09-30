import React from 'react';

import { FieldValues } from 'react-hook-form';

import { FormField, FormItem, FormMessage } from '@/components/common/form';
import { SearchableSelectPanelProps } from '@/components/common/searchable-select-panel';

import SelectPopover from '../../input-fields/select-popover';

interface FormPopoverSelectProps extends Omit<SearchableSelectPanelProps, 'selected' | 'onSelectionChange'> {
  form: FieldValues;
  label: string;
  name: string;
  required?: boolean;
  panelClassName?: string;
}

export const FormSelectPopover = (
  {
    form,  name, className, ...props
  }: FormPopoverSelectProps
) => {

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem className={className}>
          <SelectPopover
            value={field.value}
            onChange={field.onChange}
            {...props}
          />
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormSelectPopover;
