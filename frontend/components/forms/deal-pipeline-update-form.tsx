
import { FormContainer } from "@/components/common/form";
import { FormSearchableSelect } from "@/components/common/form/input-fields/form-searchable-select";
import { SearchablePipelineSelect } from "@/components/common/searchable-pipeline-select";
import { SelectOption } from "@/components/common/searchable-select";
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useDealPipelineUpdateForm } from "@/hooks/components/forms/useDealPipelineUpdateForm";

export interface DealPipelineUpdateFormProps {
    children: React.ReactNode;
    defaultPipeline: SelectOption[];
    defaultStage?: SelectOption[];
    triggerClassName?: string;
}

export const DealPipelineUpdateForm = () => {
    const { form, onSubmit, isPending, selectedPipelineStages } = useDealPipelineUpdateForm();

    return (
        <Card className="min-w-100">
            <div className='min-h-50 overflow-y-auto'>
                <FormContainer
                        methods={form}
                        onSubmit={form.handleSubmit(onSubmit)}
                        footer={
                            <Button loading={isPending} fullWidth type="submit">
                                Save
                            </Button>
                        }
                    >
                        <FormSearchableSelect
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
                    </FormContainer>
                </div>
        </Card>
    )
}

export default DealPipelineUpdateForm;