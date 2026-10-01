import { useMemo, useEffect, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { Resolver, useForm, useWatch } from "react-hook-form";
import z from "zod";

import { DealUpdateFormProps } from "@/components/forms/deal-update-form";
import { DEAL_FORM_FIELDS } from "@/constants/deals";
import { useDealAssignCompaniesApi } from "@/hooks/http-api/deals/useDealAssignCompaniesApi";
import { useDealContactAssignApi } from "@/hooks/http-api/deals/useDealContactAssignApi";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { DealsUpdateRequestType } from "@/services/deals/ideals-service";
import { buildUtcDate } from "@/utils/date";

interface Choice<T = string> { value: T; label: string }
type PipelineChoice = Choice<number> & {
  stages?: Array<{ id: number; name: string }>;
};

interface DealUpdateFormValues {
  name?: string;
  amount?: string;
  currency?: Choice<string>[];
  dealType?: Choice<string>[];
  priority?: Choice<string>[];
  closeDate?: string;
  contacts?: Choice<number>[];
  companies?: Choice<number>[];
  owner?: Choice<number>[];
  pipeline?: PipelineChoice[];
  stage?: Choice<number>[];
  nextStep?: string;
  nextStepDate?: string;
  primaryUseCase?: string;
  painDesiredOutcome?: string;
  urgency?: Choice<string>[];
  decisionMakerAccess?: Choice<"yes" | "no">[];
  budgetStrategicValue?: string;
  partnershipCapacity?: string;
  technicalRequirements?: string;
  engagementType?: Choice<string>[];
  proposalDate?: string;
  contractDate?: string;
}

const selectField = () =>
  z.array(
    z.object({
      value: z.string().min(1),
      label: z.string().min(1),
    }),
  );

const dealUpdateSchema = (update: string) => {
  return z.object({
    ...(update === "name" && { name: z.string().min(1, "Name is required") }),
    ...(update === "pipeline" && {
      pipeline: z
        .array(
          z.object({
            value: z.number().min(1, "Value is required"),
            label: z.string().min(1, "Name is required"),
            stages: z
              .array(
                z.object({
                  id: z.number(),
                  name: z.string(),
                }),
              )
              .optional(),
          }),
        )
        .min(1, "Pipeline is required"),
      stage: z
        .array(
          z.object({
            value: z.number().min(1, "Value is required"),
            label: z.string().min(1, "Name is required"),
          }),
        )
        .min(1, "Stage is required"),
    }),
    ...(update === "amount" && {
      amount: z.string(),
      currency: z.array(
        z.object({
          value: z.string().min(1, "Currency is required"),
          label: z.string().min(1, "Currency is required"),
        }),
      ),
    }),
    ...(update === "dealType" && {
      dealType: z.array(
        z.object({
          value: z.string().min(1, "Deal Type is required"),
          label: z.string().min(1, "Deal Type is required"),
        }),
      ),
    }),
    ...(update === "priority" && {
      priority: z.array(
        z.object({
          value: z.string().min(1, "Priority is required"),
          label: z.string().min(1, "Priority is required"),
        }),
      ),
    }),
    ...(update === "closeDate" && { closeDate: z.string() }),
    ...(update === "contacts" && {
      contacts: z.array(
        z.object({
          value: z.number().min(1, "Contact is required"),
          label: z.string().min(1, "Contact is required"),
        }),
      ),
    }),
    ...(update === "companies" && {
      companies: z.array(
        z.object({
          value: z.number().min(1, "Company is required"),
          label: z.string().min(1, "Company is required"),
        }),
      ),
    }),
    ...(update === "owner" && {
      owner: z.array(
        z.object({
          value: z.number().min(1, "Deal Owner is required"),
          label: z.string().min(1, "Deal Owner is required"),
        }),
      ),
    }),
    ...(update === "nextStep" && {
      nextStep: z.string().optional(),
      nextStepDate: z.string().optional(),
    }),
    ...(update === "qualification" && {
      primaryUseCase: z.string().optional(),
      painDesiredOutcome: z.string().optional(),
      urgency: selectField().optional(),
      decisionMakerAccess: selectField().optional(),
      budgetStrategicValue: z.string().optional(),
      partnershipCapacity: z.string().optional(),
    }),
    ...(update === "technical" && {
      technicalRequirements: z.string().optional(),
      engagementType: selectField().optional(),
      proposalDate: z.string().optional(),
      contractDate: z.string().optional(),
    }),
  });
};

export const useDealUpdateForm = (props: DealUpdateFormProps) => {
  const [open, setOpen] = useState(false);
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const validationSchema = dealUpdateSchema(props.update);
  const { data } = useFetchDealDetailApi(id);

  const form = useForm<DealUpdateFormValues>({
    resolver: zodResolver(validationSchema) as Resolver<DealUpdateFormValues>,
    defaultValues: {
      name: data?.name,
      amount:
        data?.amount === null || data?.amount === undefined
          ? ""
          : String(data.amount),
      currency: data?.currency
        ? [{ label: data?.currency, value: data?.currency }]
        : [],
      dealType: [],
      priority: [],
      closeDate: data?.closeDate ? new Date(data.closeDate).toISOString() : "",
      contacts: [],
      companies: [],
      owner: [],
      pipeline: [],
      stage: [],
      nextStep: data?.nextStep || "",
      nextStepDate: data?.nextStepDate || "",
      primaryUseCase: data?.primaryUseCase || "",
      painDesiredOutcome: data?.painDesiredOutcome || "",
      urgency: data?.urgency
        ? [{ label: data.urgency, value: data.urgency }]
        : [],
      decisionMakerAccess:
        data?.decisionMakerAccess === null ||
        data?.decisionMakerAccess === undefined
          ? []
          : [
              {
                label: data.decisionMakerAccess ? "Yes" : "No",
                value: data.decisionMakerAccess ? "yes" : "no",
              },
            ],
      budgetStrategicValue: data?.budgetStrategicValue || "",
      partnershipCapacity: data?.partnershipCapacity || "",
      technicalRequirements: data?.technicalRequirements || "",
      engagementType: data?.engagementType
        ? [{ label: data.engagementType, value: data.engagementType }]
        : [],
      proposalDate: data?.proposalDate || "",
      contractDate: data?.contractDate || "",
    },
  });

  const { mutate: handleDealUpdate, isPending } = useDealUpdateApi({
    onSuccess: () => setOpen(false),
  });

  const { mutate: handleDealContactsAssign } = useDealContactAssignApi();
  const { mutate: handleDealCompaniesAssign } = useDealAssignCompaniesApi();

  const selectedPipeline = useWatch({
    control: form.control,
    name: "pipeline",
  });

  const selectedPipelineStages = useMemo(() => {
    if (
      !selectedPipeline ||
      selectedPipeline.length === 0 ||
      !selectedPipeline[0].stages
    ) {
      return [];
    }
    const pipelineStages = selectedPipeline[0].stages?.map((stage) => ({
      label: stage.name,
      value: stage.id,
    }));
    return pipelineStages;
  }, [form, selectedPipeline]);

  useEffect(() => {
    if (!selectedPipeline?.[0]) {
      return;
    }
    const currentSelectedStage = form.getValues("stage");
    const isStagePresentInPipeline = selectedPipeline[0].stages?.find(
      (stage) => stage.id === currentSelectedStage?.[0]?.value,
    );
    if (!isStagePresentInPipeline) {
      form.setValue("stage", []);
    }
  }, [selectedPipeline]);

  const onSubmit = (values: DealUpdateFormValues) => {
    let payload: Record<string, unknown> = {};
    switch (props.update) {
      case DEAL_FORM_FIELDS.name:
        payload = { name: values.name };
        break;
      case DEAL_FORM_FIELDS.pipeline: {
        const pipelineId = values.pipeline?.[0]?.value;
        const stageId = values.stage?.[0]?.value;
        if (pipelineId === null || pipelineId === undefined || stageId === null || stageId === undefined) {
          return;
        }
        payload = { pipelineId, stageId };
        break;
      }
      case DEAL_FORM_FIELDS.amount: {
        const currency = values.currency?.[0]?.value;
        if (!currency || values.amount === null || values.amount === undefined) {
          return;
        }
        payload = { amount: parseInt(values.amount, 10), currency };
        break;
      }
      case DEAL_FORM_FIELDS.dealType: {
        const dealType = values.dealType?.[0]?.value;
        if (!dealType) {return;}
        payload = { type: dealType };
        break;
      }
      case DEAL_FORM_FIELDS.priority: {
        const priority = values.priority?.[0]?.value;
        if (!priority) {return;}
        payload = { priority };
        break;
      }
      case DEAL_FORM_FIELDS.closeDate: {
        if (!values.closeDate) {return;}
        const closeDate = buildUtcDate(values.closeDate);
        payload = { closeDate: closeDate.toISOString() };
        break;
      }
      case DEAL_FORM_FIELDS.contacts: {
        const contactIds = values.contacts?.map((contact) => contact.value);
        payload = { contactIds };
        break;
      }
      case DEAL_FORM_FIELDS.companies: {
        const companyIds = values.companies?.map((company) => company.value);
        payload = { companyIds };
        break;
      }
      case DEAL_FORM_FIELDS.owner: {
        const ownerId = values.owner?.[0]?.value;
        if (ownerId === null || ownerId === undefined) {return;}
        payload = { ownerId };
        break;
      }
      case DEAL_FORM_FIELDS.nextStep:
        payload = {
          nextStep: values.nextStep || "",
          nextStepDate: values.nextStepDate
            ? buildUtcDate(values.nextStepDate).toISOString()
            : undefined,
        };
        break;
      case DEAL_FORM_FIELDS.qualification:
        payload = {
          primaryUseCase: values.primaryUseCase || "",
          painDesiredOutcome: values.painDesiredOutcome || "",
          urgency: values.urgency?.[0]?.value || "",
          decisionMakerAccess: values.decisionMakerAccess?.[0]?.value === "yes",
          budgetStrategicValue: values.budgetStrategicValue || "",
          partnershipCapacity: values.partnershipCapacity || "",
        };
        break;
      case DEAL_FORM_FIELDS.technical:
        payload = {
          technicalRequirements: values.technicalRequirements || "",
          engagementType: values.engagementType?.[0]?.value || "",
          proposalDate: values.proposalDate
            ? buildUtcDate(values.proposalDate).toISOString()
            : undefined,
          contractDate: values.contractDate
            ? buildUtcDate(values.contractDate).toISOString()
            : undefined,
        };
        break;
      default:
        break;
    }

    switch (props.update) {
      case DEAL_FORM_FIELDS.contacts:
        handleDealContactsAssign({
          dealId: id,
          contactIds: values.contacts?.map((contact) => contact.value) ?? [],
        });
        break;
      case DEAL_FORM_FIELDS.companies:
        handleDealCompaniesAssign({
          dealId: id,
          companyIds: values.companies?.map((company) => company.value) ?? [],
        });
        break;
      default:
        handleDealUpdate({ ...payload, id } as DealsUpdateRequestType);
        break;
    }
  };

  return { selectedPipelineStages, onSubmit, form, isPending, open, setOpen };
};
