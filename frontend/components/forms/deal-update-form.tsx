import dynamic from "next/dynamic";

import { FormContainer } from "@/components/common/form";
import { Popover } from '@/components/common/popover';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from "@/components/ui/spinner";
import { ENGAGEMENT_TYPE_LIST, URGENCY_LIST, YES_NO_LIST } from '@/constants/crm';
import { AMOUNT_CURRENCY_TYPES, DEAL_FORM_FIELDS, DEAL_PRIORITY_LIST, DEAL_TYPE_LIST } from '@/constants/deals';
import { useDealUpdateForm } from "@/hooks/components/forms/useDealUpdateForm";

const FormTextInput = dynamic(() => import("@/components/common/form/input-fields/form-text-input"), {
  loading: () => <Spinner variant="center" />,
});

const FormSearchableSelect = dynamic(() => import("@/components/common/form/input-fields/form-searchable-select"), {
  loading: () => <Spinner variant="center" />,
});

const SearchablePipelineSelect = dynamic(() => import("@/components/common/searchable-pipeline-select"), {
  loading: () => <Spinner variant="center" />,
});

const SearchableContactSelect = dynamic(() => import("@/components/common/searchable-contact-select"), {
  loading: () => <Spinner variant="center" />,
});

const SearchableCompanySelect = dynamic(() => import("@/components/common/searchable-company-select"), {
  loading: () => <Spinner variant="center" />,
});

const SearchableUsereSelect = dynamic(() => import("@/components/common/searchable-user-select"), {
  loading: () => <Spinner variant="center" />,
});

const FormDatePicker = dynamic(() => import("@/components/common/form/input-fields/form-date-picker"), {
  loading: () => <Spinner variant="center" />,
});

const FormTextAreaInput = dynamic(() => import("@/components/common/form/input-fields/form-text-area-input"), {
  loading: () => <Spinner variant="center" />,
});

export interface DealUpdateFormProps {
    update: DEAL_FORM_FIELDS;
    title?: string;
    children: React.ReactNode;
}

export const DealUpdateForm = (props: DealUpdateFormProps) => {
  const {
    form,
    onSubmit,
    isPending,
    selectedPipelineStages,
    open,
    setOpen
  } = useDealUpdateForm(props);

    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            trigger={
              <div onClick={() => setOpen(true)} aria-label={props.title}>
                {props.children}
              </div>
            }
        >
            <Card className="min-w-100 py-0 px-0">
                <div className='min-h-30 max-h-70 overflow-y-auto px-4 py-4'>
                    <FormContainer
                            methods={form}
                            onSubmit={form.handleSubmit(onSubmit)}
                            footer={
                                <Button loading={isPending} fullWidth type="submit">
                                    Save
                                </Button>
                            }
                        >
                            {props.update === DEAL_FORM_FIELDS.name && (
                                <FormTextInput
                                    form={form}
                                    name="name"
                                    label="Name"
                                    placeholder="Enter deal name"
                                    required
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.pipeline && (
                                <>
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
                                        name="stage"
                                        label="Stage"
                                        placeholder="Select deal stage"
                                        mode="single"
                                        allowClear={false}
                                        form={form}
                                        options={selectedPipelineStages}
                                        required
                                    />
                                </>
                            )}
                            {props.update === DEAL_FORM_FIELDS.amount && (
                                <>
                                    <FormSearchableSelect
                                        form={form}
                                        name="currency"
                                        label="Currency"
                                        placeholder="Select amount currency"
                                        options={AMOUNT_CURRENCY_TYPES}
                                        mode="single"
                                        allowClear={false}
                                        required
                                    />
                                    <FormTextInput
                                        form={form}
                                        name="amount"
                                        label="Amount"
                                        placeholder="Enter deal Amount"
                                        required
                                    />
                                </>
                            )}
                            {props.update === DEAL_FORM_FIELDS.dealType && (
                                <FormSearchableSelect
                                    form={form}
                                    name="dealType"
                                    label="Deal Type"
                                    placeholder="Select Deal Type"
                                    options={DEAL_TYPE_LIST}
                                    mode="single"
                                    allowClear={false}
                                    required
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.priority && (
                                <FormSearchableSelect
                                    form={form}
                                    name="priority"
                                    label="Priority"
                                    placeholder="Select Priority"
                                    options={DEAL_PRIORITY_LIST}
                                    mode="single"
                                    allowClear={false}
                                    required
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.closeDate && (
                                <FormDatePicker
                                    form={form}
                                    name="closeDate"
                                    label="Close Date"
                                    placeholder="Select deal close date"
                                    required
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.contacts && (
                                <FormSearchableSelect
                                    enabled
                                    form={form}
                                    name="contacts"
                                    label="Contact"
                                    placeholder="Select contacts"
                                    component={SearchableContactSelect}
                                    maxVisibleTags={1}
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.companies && (
                                <FormSearchableSelect
                                    form={form}
                                    name="companies"
                                    label="Company"
                                    placeholder="Select companies"
                                    component={SearchableCompanySelect}
                                    maxVisibleTags={1}
                                    required
                                />
                            )}
                            {props.update === DEAL_FORM_FIELDS.nextStep && (
                                <>
                                    <FormTextInput
                                        form={form}
                                        name="nextStep"
                                        label="Next Step"
                                        placeholder="e.g. Send proposal by Friday"
                                    />
                                    <FormDatePicker
                                        form={form}
                                        name="nextStepDate"
                                        label="Next Step Date"
                                        placeholder="Select next step date"
                                    />
                                </>
                            )}
                            {props.update === DEAL_FORM_FIELDS.qualification && (
                                <>
                                    <FormTextInput
                                        form={form}
                                        name="primaryUseCase"
                                        label="Primary Use Case"
                                        placeholder="What would they use Meritemap for?"
                                    />
                                    <FormTextAreaInput
                                        form={form}
                                        name="painDesiredOutcome"
                                        label="Pain / Desired Outcome"
                                        placeholder="What are they trying to solve?"
                                    />
                                    <FormSearchableSelect
                                        form={form}
                                        name="urgency"
                                        label="Urgency"
                                        placeholder="How urgent is it?"
                                        options={[...URGENCY_LIST]}
                                        mode="single"
                                    />
                                    <FormSearchableSelect
                                        form={form}
                                        name="decisionMakerAccess"
                                        label="Decision Maker Access"
                                        placeholder="Do we have access?"
                                        options={[...YES_NO_LIST]}
                                        mode="single"
                                    />
                                    <FormTextInput
                                        form={form}
                                        name="budgetStrategicValue"
                                        label="Budget / Strategic Value"
                                        placeholder="Budget, or strategic logo play?"
                                    />
                                    <FormTextInput
                                        form={form}
                                        name="partnershipCapacity"
                                        label="Partnership Capacity"
                                        placeholder="Enter partnership capacity"
                                    />
                                </>
                            )}
                            {props.update === DEAL_FORM_FIELDS.technical && (
                                <>
                                    <FormTextAreaInput
                                        form={form}
                                        name="technicalRequirements"
                                        label="Technical Requirements"
                                        placeholder="What systems do they use?"
                                    />
                                    <FormSearchableSelect
                                        form={form}
                                        name="engagementType"
                                        label="Engagement Type"
                                        placeholder="Standard / Custom / Pilot"
                                        options={[...ENGAGEMENT_TYPE_LIST]}
                                        mode="single"
                                    />
                                    <FormDatePicker
                                        form={form}
                                        name="proposalDate"
                                        label="Proposal Date"
                                        placeholder="Select proposal date"
                                    />
                                    <FormDatePicker
                                        form={form}
                                        name="contractDate"
                                        label="Contract Date"
                                        placeholder="Select contract date"
                                    />
                                </>
                            )}
                            {props.update === DEAL_FORM_FIELDS.owner && (
                                <FormSearchableSelect
                                    form={form}
                                    name="owner"
                                    label="Deal Owner"
                                    placeholder="Select deal owner"
                                    mode="single"
                                    allowClear={false}
                                    component={SearchableUsereSelect}
                                    required
                                />
                            )}
                        </FormContainer>
                    </div>
            </Card>
        </Popover>
    )
}

export default DealUpdateForm;
