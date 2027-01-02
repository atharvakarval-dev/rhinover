import { buildUtcDate } from "@/utils/date";
import { useState, useMemo, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";

import { DealCreateFormProps } from "@/components/forms/deal-create-form";
import { useDealsCreateApi } from "@/hooks/http-api/deals/useDealCreatApi";
import { DealsCreateRequestType } from "@/services/deals/ideals-service";

const dealCreateSchema = z.object({
    name: z.string().min(1, 'Name is required'),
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
    amount: z.string().optional(),
    currency: z.array(
            z.object({
            value: z.string().min(1, "Currency is required"),
            label: z.string().min(1, "Currency is required"),
        })
    ).optional(),
    dealType: z.array(
        z.object({
            value: z.string().min(1, "Deal Type is required"),
            label: z.string().min(1, "Deal Type is required"),
        })
    ).optional(),
    priority: z.array(
        z.object({
            value: z.string().min(1, "Priority is required"),
            label: z.string().min(1, "Priority is required"),
        })
    ).optional(),
    closeDate: z.string().optional(),
    contacts: z.array(
        z.object({
            value: z.number().min(1, "Contact is required"),
            label: z.string().min(1, "Contact is required"),
        })
    ).optional(),
    companies: z.array(
        z.object({
            value: z.number().min(1, "Company is required"),
            label: z.string().min(1, "Company is required"),
        })
    ).optional(),
    owner: z.array(
        z.object({
            value: z.number().min(1, "Deal Owner is required"),
            label: z.string().min(1, "Deal Owner is required"),
        })
    ),
});

const formDefaultValues = {
    name: '',
    amount: '',
    currency: [],
    dealType: [],
    priority: [],
    closeDate: '',
    contacts: [],
    companies: [],
    owner: [],
}

export const useDealCreateForm = (
  { defaultPipeline = [], defaultStage = [] }: DealCreateFormProps
) => {
    const [open, setOpen] = useState(false);

    const form = useForm<z.infer<typeof dealCreateSchema>>({
        resolver: zodResolver(dealCreateSchema),
        defaultValues: {
            pipeline: defaultPipeline,
            stage: defaultStage || [],
            ...formDefaultValues
        },
    });

    const { mutate: handleDealCreate, isPending } = useDealsCreateApi(() => {
        setOpen(false);
        form.reset({
            pipeline: defaultPipeline,
            stage: defaultStage || [],
            ...formDefaultValues
        });
    });

    const selectedPipeline = useWatch({
        control: form.control,
        name: "pipeline",
    });

    const selectedPipelineStages = useMemo(() => {
        if(!selectedPipeline || selectedPipeline.length === 0 || !selectedPipeline[0].stages) {
            return [];
        }
        const pipelineStages = selectedPipeline[0].stages?.map((stage) =>
          ({ label: stage.name, value: stage.id })
        );
        return pipelineStages;
    }, [form, selectedPipeline]);

    useEffect(() => {
        const currentSelectedStage = form.getValues('stage');
        const isStagePresentInPipeline = selectedPipeline[0].stages?.find((stage) =>
          stage.id === currentSelectedStage[0]?.value
        );
        if(!isStagePresentInPipeline) {
            form.setValue('stage', []);
        }
    }, [selectedPipeline]);

    const onSubmit = (values: z.infer<typeof dealCreateSchema>) => {
        const {
            pipeline: [{ value: pipelineId }],
            stage: [{ value: stageId }],
            owner: [{ value: ownerId }],
            contacts: contacts,
            companies: companies,
            currency: [{ value: currency } = {}] = [],
            dealType: [{ value: type } = {}] = [],
            priority: [{ value: priority } = {}] = [],
            closeDate,
            amount,
            ...restValues
        } = values;
        const contactIds = contacts?.map((contact) => contact.value);
        const companyIds = companies?.map((contact) => contact.value);
        const payload: DealsCreateRequestType = {
            ...restValues,
            pipelineId,
            stageId,
            ownerId,
            ...(currency && { currency }),
            ...(type && { type }),
            ...(priority && { priority }),
            ...(amount && { amount: parseInt(amount) }),
            ...(contactIds?.length && { contactIds }),
            ...(companyIds?.length && { companyIds }),
            ...(closeDate && { closeDate: buildUtcDate(closeDate).toISOString() }),
        }
        handleDealCreate(payload);
    }

    return {selectedPipelineStages, onSubmit, open, setOpen, form, isPending};
}
