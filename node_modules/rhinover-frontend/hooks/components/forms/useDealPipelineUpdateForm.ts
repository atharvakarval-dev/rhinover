import { useMemo, useEffect } from "react";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { useParams } from "next/navigation";

const dealPipelineUpdateSchema = z.object({
    pipeline: z.array(
        z.object({
            value: z.number().min(1, "Value is required"),
            label: z.string().min(1, "Name is required"),
            stages: z.array(z.object({
                id: z.number(),
                name: z.string(),
            })).optional(),
        })
    ).min(1, 'Pipeline is required'),
    stage: z.array(
        z.object({
            value: z.number().min(1, "Value is required"),
            label: z.string().min(1, "Name is required"),
        })
    ).min(1, 'Stage is required'),
});

export const useDealPipelineUpdateForm = () => {

    const { id } = useParams();
    
    const form = useForm<z.infer<typeof dealPipelineUpdateSchema>>({
        resolver: zodResolver(dealPipelineUpdateSchema),
        defaultValues: {
            pipeline: [],
            stage: [],
        },
    });

    const { mutate: handleDealUpdate, isPending } = useDealUpdateApi();

    const selectedPipeline = useWatch({
        control: form.control,
        name: "pipeline",
    });

    const selectedPipelineStages = useMemo(() => {
        if(!selectedPipeline || selectedPipeline.length === 0 || !selectedPipeline[0].stages) {
            return [];
        }
        const pipelineStages = selectedPipeline[0].stages?.map((stage) => ({ label: stage.name, value: stage.id }));
        return pipelineStages;
    }, [selectedPipeline]);

    useEffect(() => {
        if(!selectedPipeline[0]) {
            return;
        }
        const currentSelectedStage = form.getValues('stage');
        const isStagePresentInPipeline = selectedPipeline[0].stages?.find((stage) => stage.id === currentSelectedStage[0]?.value);
        if(!isStagePresentInPipeline) {
            form.setValue('stage', []);
        }
    }, [selectedPipeline]);


    const onSubmit = (values: z.infer<typeof dealPipelineUpdateSchema>) => {
        const { 
            pipeline: [{ value: pipelineId }],
            stage: [{ value: stageId }],
        } = values;
        const payload = {
            pipelineId,
            stageId,
        }
        handleDealUpdate({ ...payload, id });
    }


    return {selectedPipelineStages, onSubmit, form, isPending};
}
