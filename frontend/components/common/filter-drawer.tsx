import React, { useMemo, useState } from 'react';
import { X, FilterIcon } from "lucide-react";

import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { FormContainer } from "@/components/common/form";
import { Button } from '@/components/ui/button';
import { Text } from '@/components/common/text';
import { Icon } from '@/components/common/icon';
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormDatePicker } from "@/components/common/form/input-fields/form-date-picker";

interface FieldConfig {
  type: "text" | "select" | "date" | "daterange";
  label: string;
  name: string;
  mode?: "single" | "multiple"
  options?: { label: string; value: string }[];
  props?: Record<string, unknown>;
}

export interface FilterProps {
  title?: string;
  fields: FieldConfig[];
}

type IProps = React.ComponentPropsWithoutRef<typeof Drawer> & {
    filters: FieldConfig[];
    onApply: (values: any) => void;
    className?: string;
    title?: string;
    triggerLabel?: string;
};

export const FilterDrawer = ({ children, className, title = 'Filters', triggerLabel = 'Filter', filters, onApply, ...props }: IProps) => {
    const [open, setOpen] = useState(false);

    const defaultValues = useMemo(() => {
        const valuesObj: any = {};
        filters.forEach((filter) => {
            valuesObj[filter.name] = '';
        });
        return valuesObj;
    }, [filters]);
    
    const form = useForm<z.infer<typeof defaultValues>>({
        defaultValues,
    });

    const onSubmit = (values: any) => {
        onApply(values);
        setOpen(false);
    }

    const onReset = () => {
        form.reset();
        onApply({});
        setOpen(false);
    }

    return (
        <Drawer {...props} open={open} onClose={() => { setOpen(false) }} direction="right" >
            <Button onClick={() => setOpen(true) } variant="outline" >
                <Icon icon={FilterIcon} className='mr-1' />
                <Text>{triggerLabel}</Text>
            </Button>
            <DrawerContent className={className}>
                <DrawerTitle hidden />
                <div className='bg-primary p-4 mb-4 flex justify-between'>
                    <Text color="primaryForeground">{title}</Text>
                    <Icon
                        icon={X}
                        size="sm"
                        className="cursor-pointer"
                        color="primaryForeground"
                        onClick={(e) => {
                            setOpen(false)
                        }}
                    />
                </div>
                <div className='p-4 h-full overflow-auto'>
                    <FormContainer
                        methods={form}
                        onSubmit={form.handleSubmit(onSubmit)}
                        footer={
                            <div className="flex">
                                <Button
                                    onClick={onReset}
                                    fullWidth variant="outline"
                                    className='mr-2'
                                >
                                    Reset
                                </Button>
                                <Button fullWidth type="submit">
                                    Apply
                                </Button>
                            </div>
                        }
                    >
                        {filters.map((filter) => {
                            const fieldProps = {
                                form: { ...form },
                                label: filter.label,
                                name: filter.name,
                                options: filter.options,
                                ...filter.props,
                            };
                            let fieldComponent: any = null;
                            switch (filter.type) {
                                case 'text':
                                    fieldComponent = <FormTextInput {...fieldProps} key={filter.name} />
                                    break;
                                case 'date':
                                    fieldComponent = <FormDatePicker {...fieldProps} key={filter.name} />
                                    break;
                                case 'daterange':
                                    fieldComponent = <FormDatePicker {...fieldProps} key={filter.name} mode="range" />
                                    break;
                                case 'select':
                                    fieldComponent = <FormSearchableSelect {...fieldProps} key={filter.name} />
                                    break;
                                default:
                                    break;
                            }
                            return fieldComponent;
                        })}
                    </FormContainer>
                </div>
            </DrawerContent>
        </Drawer>
    );
};
