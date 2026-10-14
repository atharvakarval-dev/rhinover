import React from 'react';

import { FieldValues } from 'react-hook-form';

import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';
import { Text } from '@/components/common/text';

import { DatePickerInputBox } from '../../input-fields/date-picker-input-box';
import { DateRangePickerInputBox } from '../../input-fields/date-range-picker-input-box';

interface IProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'form'> {
  form: FieldValues;
  label: string;
  name: string;
  type?: React.HTMLInputTypeAttribute;
  icon?: React.ReactNode;
  required?: boolean;
  displayFormat?: string;
  minDate?: string; // ISO string
  maxDate?: string; // ISO string
  mode?: 'single' | 'range';
}

export const FormDatePicker: React.FC<IProps> = ({ form, name, label, displayFormat = 'PPP', required, ...props }) => {
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Text size="xs" weight="medium" color="default" className="font-semibold text-spruce-900 tracking-tight">
            {label}
            {required ? (
              <Text color="danger" as="span">
                {' '}
                *
              </Text>
            ) : null}
          </Text>
          <FormControl>
            <div className='my-1'>
              {props.mode === 'range' ? (
                <DateRangePickerInputBox
                  date={field.value}
                  onChange={(date) => {
                    field.onChange(date || undefined);
                  }}
                  placeholder={props.placeholder || 'Select date'}
                  displayFormat={displayFormat}
                />
              ) : (
                <DatePickerInputBox
                  date={field.value || undefined}
                  onChange={(date) => {
                    field.onChange(date || undefined);
                  }}
                  placeholder={props.placeholder || 'Select date'}
                  minDate={props.minDate}
                  maxDate={props.maxDate}
                  displayFormat={displayFormat}
                />
              )}
            </div>
          </FormControl>
          <FormMessage className="text-xs text-destructive" />
        </FormItem>
      )}
    />
  );
};

export default FormDatePicker;
