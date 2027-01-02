import { useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { FieldErrors, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";
import z from "zod";

import { usePipelineCreateApi } from "@/hooks/http-api/pipelines/usePipelineCreateApi";

const pipelineCreateSchema = z.object({
  name: z
    .string()
    .trim()
    .min(3, "Pipeline name must be at least 3 characters"),
  stages: z
    .array(
      z.object({
        value: z.string().trim().min(1, "Stage name is required"),
        probability: z
          .string()
          .trim()
          .min(1, "Probability is required")
          .refine((val) => {
            const num = Number(val);
            return Number.isInteger(num) && num >= 0 && num <= 100;
          }, "Enter a whole number from 0 to 100"),
        maxDwellHours: z
          .string()
          .optional()
          .refine((val) => {
            if (!val || val.trim() === "") return true;
            const num = Number(val);
            return Number.isInteger(num) && num >= 0;
          }, "SLA hours must be 0 or greater"),
      }),
    )
    .min(2, "Add at least 2 stages")
    .superRefine((stages, ctx) => {
      const seen = new Set<string>();
      stages.forEach((stage, index) => {
        const key = stage.value.trim().toLowerCase();
        if (!key) return;
        if (seen.has(key)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Stage names must be unique",
            path: [index, "value"],
          });
        }
        seen.add(key);
      });
    }),
});

type PipelineCreateFormValues = z.infer<typeof pipelineCreateSchema>;

const formDefaultValues: PipelineCreateFormValues = {
  name: "",
  stages: [
    { value: "Discovery", probability: "25", maxDwellHours: "" },
    { value: "Closed Won", probability: "100", maxDwellHours: "" },
  ],
};

function extractApiErrorMessage(error: unknown): string {
  const err = error as {
    response?: { data?: { message?: string | string[] } };
    message?: string;
  };
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg) && msg.length > 0) return msg.join(". ");
  if (typeof msg === "string" && msg.trim()) return msg;
  if (typeof err?.message === "string" && err.message.trim()) return err.message;
  return "Could not create pipeline. Please try again.";
}

function extractFirstValidationError(
  errors: FieldErrors<PipelineCreateFormValues>,
): string {
  if (errors.name?.message) return String(errors.name.message);
  const stageRoot =
    (errors.stages as { root?: { message?: string }; message?: string } | undefined)
      ?.root?.message ||
    (errors.stages as { message?: string } | undefined)?.message;
  if (stageRoot) return String(stageRoot);
  if (Array.isArray(errors.stages)) {
    for (let i = 0; i < errors.stages.length; i++) {
      const s = errors.stages[i];
      if (!s) continue;
      if (s.value?.message) return `Stage ${i + 1}: ${s.value.message}`;
      if (s.probability?.message) return `Stage ${i + 1}: ${s.probability.message}`;
      if (s.maxDwellHours?.message) return `Stage ${i + 1}: ${s.maxDwellHours.message}`;
    }
  }
  return "Please check the pipeline name and stages before submitting.";
}

export const usePipelineCreateForm = () => {
  const [open, setOpenState] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const form = useForm<PipelineCreateFormValues>({
    resolver: zodResolver(pipelineCreateSchema),
    defaultValues: formDefaultValues,
  });

  const { fields, append, remove, swap } = useFieldArray({
    control: form.control,
    name: "stages",
  });

  const setOpen = (next: boolean) => {
    setSubmitError(null);
    setOpenState(next);
  };

  const { mutate: createPipeline, isPending } = usePipelineCreateApi(
    () => {
      setSubmitError(null);
      setOpenState(false);
      form.reset(formDefaultValues);
    },
    (error) => {
      const msg = extractApiErrorMessage(error);
      setSubmitError(msg);
    },
  );

  const moveUp = (index: number) => {
    if (index > 0) swap(index, index - 1);
  };

  const moveDown = (index: number) => {
    if (index < fields.length - 1) swap(index, index + 1);
  };

  const onSubmit = (values: PipelineCreateFormValues) => {
    setSubmitError(null);
    const payload = {
      name: values.name.trim(),
      stages: values.stages.map((stage, index) => ({
        name: stage.value.trim(),
        probability: parseInt(stage.probability, 10),
        sequenceNo: index + 1,
        maxDwellHours:
          stage.maxDwellHours && stage.maxDwellHours.trim() !== ""
            ? parseInt(stage.maxDwellHours, 10)
            : null,
      })),
    };
    createPipeline(payload);
  };

  const onInvalid = (errors: FieldErrors<PipelineCreateFormValues>) => {
    const msg = extractFirstValidationError(errors);
    setSubmitError(msg);
    toast.error(msg);
  };

  const handleClose = () => {
    if (isPending) return;
    setSubmitError(null);
    form.reset({ ...formDefaultValues });
    setOpenState(false);
  };

  return {
    open,
    setOpen,
    onSubmit,
    onInvalid,
    submitError,
    form,
    isPending,
    fields,
    append,
    remove,
    moveUp,
    moveDown,
    handleClose,
  };
};
