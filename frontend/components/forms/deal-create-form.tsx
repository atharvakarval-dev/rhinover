import { X } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormDatePicker } from "@/components/common/form/input-fields/form-date-picker";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from '@/components/common/icon';
import { SearchablePipelineSelect } from "@/components/common/searchable-pipeline-select";
import { SelectOption } from "@/components/common/searchable-select";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Text } from '@/components/common/text';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { AMOUNT_CURRENCY_TYPES, DEAL_PRIORITY_LIST, DEAL_TYPE_LIST } from "@/constants/deals";
import { useDealCreateForm } from "@/hooks/components/forms/useDealCreateForm";

import { SearchableCompanySelect } from "../common/searchable-company-select";
import { SearchableContactSelect } from "../common/searchable-contact-select";

export interface DealCreateFormProps {
    children: React.ReactNode;
    defaultPipeline: SelectOption[];
    defaultStage?: SelectOption[];
    triggerClassName?: string;
}

export const DealCreateForm = (props: DealCreateFormProps) => {
    const { defaultPipeline, defaultStage } = props;
    const {
      form, selectedPipelineStages, onSubmit, open, setOpen, isPending
    } = useDealCreateForm({ ...props, defaultPipeline, defaultStage });

    return (
        <Drawer open={open} onClose={() => {
          if (!isPending) {
            setOpen(false);
          }
        }} direction="right" >
            <Button onClick={() => setOpen(true) } variant="outline" className={props.triggerClassName} >
                {props.children}
            </Button>
            <DrawerContent>
                <DrawerTitle hidden />
                <div className='bg-primary p-4 mb-4 flex justify-between'>
                    <Text color="primaryForeground">Create Deal</Text>
                    <Icon
                        icon={X}
                        size="sm"
                        className="cursor-pointer"
                        color="primaryForeground"
                        onClick={() => {
                            setOpen(false)
                        }}
                    />
                </div>
                <div className='p-4 h-full overflow-auto'>
                    <FormContainer
                        methods={form}
                        onSubmit={form.handleSubmit(onSubmit)}
                        footer={
                            <Button loading={isPending} fullWidth type="submit">
                                Create
                            </Button>
                        }
                    >
                        <FormTextInput
                            form={form}
                            name="name"
                            label="Name"
                            placeholder="Enter deal name"
                            required
                        />
                        <FormSearchableSelect
                            enabled={open}
                            form={form}
                            name="pipeline"
                            label="Pipeline"
                            placeholder="Select deal pipeline"
                            mode="single"
                            allowClear={false}
                            component={SearchablePipelineSelect}
                            required

                        />
                        <FormSearchableSelect
                            form={form}
                            name="stage"
                            label="Deal Stage"
                            placeholder="Select deal stage"
                            mode="single"
                            options={selectedPipelineStages}
                            allowClear={false}
                            required
                        />
                        <FormSearchableSelect
                            form={form}
                            name="currency"
                            label="Currency"
                            placeholder="Select amount currency"
                            options={AMOUNT_CURRENCY_TYPES}
                            mode="single"
                            allowClear={false}
                        />
                        <FormTextInput
                            form={form}
                            name="amount"
                            label="Amount"
                            placeholder="Enter deal Amount"
                        />
                        <FormSearchableSelect
                            form={form}
                            name="dealType"
                            label="Deal Type"
                            placeholder="Select Deal Type"
                            options={DEAL_TYPE_LIST}
                            mode="single"
                            allowClear={false}
                        />
                        <FormSearchableSelect
                            form={form}
                            name="priority"
                            label="Priority"
                            placeholder="Select Priority"
                            options={DEAL_PRIORITY_LIST}
                            mode="single"
                            allowClear={false}
                        />
                        <FormDatePicker
                            form={form}
                            name="closeDate"
                            label="Close Date"
                            placeholder="Select deal close date"
                        />
                        <FormSearchableSelect
                            enabled={open}
                            form={form}
                            name="contacts"
                            label="Contact"
                            placeholder="Select contacts"
                            component={SearchableContactSelect}
                            maxVisibleTags={1}
                        />
                        <FormSearchableSelect
                            enabled={open}
                            form={form}
                            name="companies"
                            label="Company"
                            placeholder="Select companies"
                            component={SearchableCompanySelect}
                            maxVisibleTags={1}
                        />
                        <FormSearchableSelect
                            enabled={open}
                            form={form}
                            name="owner"
                            label="Deal Owner"
                            placeholder="Select deal owner"
                            mode="single"
                            allowClear={false}
                            component={SearchableUsereSelect}
                            required
                        />
                    </FormContainer>
                </div>
            </DrawerContent>
        </Drawer>
    )
}
