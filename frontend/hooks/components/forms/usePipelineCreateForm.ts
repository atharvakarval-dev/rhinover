import { useState, useEffect } from "react";

import { useDragAndDrop } from "@formkit/drag-and-drop/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useFieldArray } from "react-hook-form";
import z from "zod";

import { usePipelineCreateApi } from "@/hooks/http-api/pipelines/usePipelineCreateApi";

const pipelineCreateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  stages: z
    .array(
      z.object({
        value: z.string().min(1, "Stage name is required"),
        probability: z.string().min(1, "Required"),
        maxDwellHours: z.string().optional(),
      }),
    )
    .min(1, "At least one stage is required"),
});

const formDefaultValues = {
  name: "",
  stages: [{ value: "", probability: "0", maxDwellHours: "" }],
};

export const usePipelineCreateForm = () => {
  const [open, setOpen] = useState(false);

  const form = useForm<z.infer<typeof pipelineCreateSchema>>({
    resolver: zodResolver(pipelineCreateSchema),
    defaultValues: formDefaultValues,
  });

  const { control } = form;

  const { fields, append, remove, swap } = useFieldArray({
    control,
    name: "stages",
  });

  const { mutate: createPipeline, isPending } = usePipelineCreateApi(
    (response) => {
      setOpen(false);
      form.reset(formDefaultValues);
    },
  );

  // Drag and drop setup
  const [stagesList, stages, setStages] = useDragAndDrop<HTMLDivElement, any>(
    fields,
    {
      onDragend: (data) => {
        if ("initialIndex" in data.state && "targetIndex" in data.state) {
          swap(data.state.initialIndex, data.state.targetIndex);
        }
      },
    },
  );

  // Sync stages with fields
  useEffect(() => {
    if (fields.length > stages.length) {
      const newFields = fields.filter(
        (field) => !stages.find((stage) => stage.id === field.id),
      );
      setStages([...stages, ...newFields]);
    } else if (fields.length < stages.length) {
      setStages(
        stages.filter((stage) => fields.find((field) => field.id === stage.id)),
      );
    }
  }, [fields.length, fields, stages, setStages]);

  const onSubmit = (values: z.infer<typeof pipelineCreateSchema>) => {
    const payload = {
      name: values.name,
      stages: values.stages.map((stage, index) => ({
        name: stage.value,
        probability: parseInt(stage.probability),
        sequenceNo: index + 1,
        maxDwellHours:
          stage.maxDwellHours && stage.maxDwellHours.trim() !== ""
            ? parseInt(stage.maxDwellHours, 10)
            : null,
      })),
    };
    createPipeline(payload);
  };

  const handleClose = () => {
    if (isPending) {
      return;
    }

    form.reset({ ...formDefaultValues });
    setOpen(false);
  };

  return {
    open,
    setOpen,
    onSubmit,
    form,
    isPending,
    fields,
    append,
    remove,
    stagesList,
    handleClose,
  };
};
