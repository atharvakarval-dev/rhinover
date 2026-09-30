import { FieldValues } from 'react-hook-form';

import { FormField, FormItem, FormMessage } from '@/components/common/form';

import { AssociationPopover } from "./association-popover";

interface IProps {
  form: FieldValues;
  name?: string;
}

export const FormAssociationSelectPopover = ({ form, name = "associations" }: IProps) => {
  return (
    <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <AssociationPopover
              onChange={(values) => field.onChange(values)}
              selected={field.value}
            />
            <FormMessage className="text-xs text-destructive" />
          </FormItem>
        )}
      />
  )
}