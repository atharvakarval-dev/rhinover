import { useEffect, useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { differenceInMinutes, isBefore, subMinutes } from "date-fns";
import { useParams } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import z from "zod";

import { TaskFormProps } from "@/components/forms/task-form";
import { AssociationType, TaskPriority, TaskType } from "@/constants/tasks";
import { selectDateValue } from "@/constants/utils";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { useTaskCreateApi } from "@/hooks/http-api/tasks/useTaskCreateApi";
import { useTaskUpdateApi } from "@/hooks/http-api/tasks/useTaskUpdateApi";
import { combineDateAndTime, generateDateOptions } from "@/utils/date";

const taskCreateSchema = z
  .object({
    title: z.string().min(1, "Task title is required"),
    type: z
      .array(
        z.object({
          label: z.string(),
          value: z.enum(TaskType, "Select correct type"),
        }),
      )
      .min(1, "Type is required"),
    priority: z
      .array(
        z.object({
          label: z.string(),
          value: z.enum(TaskPriority, "Select correct priority"),
        }),
      )
      .min(1, "Priority is required"),
    dueOn: z
      .array(
        z.object({
          label: z.string(),
          value: z.any(),
          type: z.string().optional(),
        }),
      )
      .min(1, "Task date is required"),
    dueOnTime: z
      .array(z.object({ label: z.string(), value: z.string() }))
      .min(1, "Task time is required"),
    reminder: z.array(
      z.object({
        label: z.string(),
        value: z.any(),
        type: z.string().optional(),
      }),
    ),
    reminderTime: z.array(z.object({ label: z.string(), value: z.string() })),
    note: z.string().optional(),
    assignedTo: z.array(z.object({ label: z.string(), value: z.number() })),
    associations: z
      .array(
        z.object({
          id: z.number(),
          type: z.enum(AssociationType),
          name: z.string().optional(),
          firstName: z.string().optional(),
          lastName: z.string().optional(),
        }),
      )
      .min(1, "Minimum 1 association is required"),
    recurrenceRule: z.enum(["Daily", "Weekly", "Monthly", ""]).optional(),
    recurrenceUntil: z.string().optional(),
  })
  .superRefine(({ dueOn, dueOnTime, reminder, reminderTime }, ctx) => {
    if (
      !dueOn[0]?.value ||
      !reminder[0]?.value ||
      reminder[0]?.value === selectDateValue
    ) {
      return;
    }

    if (!dueOnTime[0]?.value) {
      ctx.addIssue({
        code: "custom",
        message: "Select activity time",
        path: ["dueOnTime"],
      });

      return;
    }

    if (reminder[0]?.type === selectDateValue && !reminderTime[0]?.value) {
      ctx.addIssue({
        code: "custom",
        message: "Select reminder time",
        path: ["reminderTime"],
      });
      return;
    }

    const dueOnDateTime = combineDateAndTime(
      dueOn[0]?.value,
      dueOnTime[0].value,
    );
    const reminderDateTime = reminderTime[0]?.value
      ? combineDateAndTime(reminder[0]?.value, reminderTime[0].value)
      : reminder[0]?.value;

    const currentDateTime = new Date();

    const reminderInMinutes =
      reminder[0]?.type === selectDateValue
        ? differenceInMinutes(dueOnDateTime, reminderDateTime)
        : reminder[0]?.value;

    const currentTimeDiffInMinutes = differenceInMinutes(
      dueOnDateTime,
      currentDateTime,
    );

    if (
      reminder[0]?.type === selectDateValue &&
      isBefore(reminderDateTime, currentDateTime)
    ) {
      ctx.addIssue({
        code: "custom",
        message: "Select correct Reminder date & time",
        path: ["reminder"],
      });
    } else if (reminderInMinutes >= currentTimeDiffInMinutes) {
      ctx.addIssue({
        code: "custom",
        message: "Select correct Reminder duration",
        path: ["reminder"],
      });
    }
  });

export type TaskFormValues = z.infer<typeof taskCreateSchema>;

const defaultValues = {
  title: "",
  type: [],
  priority: [],
  dueOn: [],
  dueOnTime: [],
  reminder: [],
  reminderTime: [],
  note: "",
  assignedTo: [],
  associations: [],
  recurrenceRule: "" as const,
  recurrenceUntil: "",
};

export const useTaskCreateForm = (props: TaskFormProps) => {
  const [open, setOpen] = useState(false);
  const params: any = useParams();

  const { data: dealDetail } = useFetchDealDetailApi(params.id);

  const { mutate: handleTaskCreate, isPending } = useTaskCreateApi(() => {
    if (props.onSuccess) {
      props.onSuccess();
    }
    setOpen(false);
  });

  const { mutate: handleTaskUpdate } = useTaskUpdateApi(() => {
    if (props.onSuccess) {
      props.onSuccess();
    }
    setOpen(false);
  });

  const form = useForm<TaskFormValues, unknown, TaskFormValues>({
    resolver: zodResolver(taskCreateSchema),
    defaultValues,
  });

  const reminder = useWatch({
    control: form.control,
    name: "reminder",
  });

  const dueOnDateOptions = useMemo(() => {
    const dateOptions = generateDateOptions();
    return [...dateOptions, { label: "Custom", value: selectDateValue }];
  }, []);

  useEffect(() => {
    if (dealDetail?.id) {
      form.setValue("associations", [
        {
          id: dealDetail.id,
          name: dealDetail.name,
          type: AssociationType.DEAL,
        },
      ]);
    }
  }, [dealDetail, form]);

  const onSubmit = (values: TaskFormValues) => {
    const associations = values.associations.map((association) => ({
      trackableId: association.id,
      trackableType: association.type,
    }));

    const dueOnDateTime = combineDateAndTime(
      values.dueOn[0]?.value,
      values.dueOnTime[0].value,
    );

    let remindAt = null;

    if (values.reminder[0]?.type === selectDateValue) {
      remindAt = values.reminderTime[0]?.value
        ? combineDateAndTime(
            values.reminder[0].value,
            values.reminderTime[0]?.value,
          )
        : values.reminder[0].value;
    } else if (values.reminder[0]?.value) {
      remindAt = subMinutes(dueOnDateTime, values.reminder[0]?.value);
    }

    const payload = {
      associations,
      title: values.title,
      type: values.type[0].value,
      priority: values.priority[0].value,
      dueOn: dueOnDateTime,
      ...(remindAt && { remindAt }),
      ...(values.note && { note: values.note }),
      ...(values.assignedTo[0] &&
        values?.assignedTo[0].value && {
          assignedTo: values?.assignedTo[0].value,
        }),
      ...(values.recurrenceRule && { recurrenceRule: values.recurrenceRule }),
      ...(values.recurrenceUntil && {
        recurrenceUntil: values.recurrenceUntil,
      }),
    };

    if (props.id) {
      handleTaskUpdate({ id: props.id, ...payload });
    } else {
      handleTaskCreate(payload);
    }
  };

  return {
    onSubmit,
    open,
    setOpen,
    form,
    isPending,
    params,
    dealDetail,
    dueOnDateOptions,
    reminder,
  };
};
