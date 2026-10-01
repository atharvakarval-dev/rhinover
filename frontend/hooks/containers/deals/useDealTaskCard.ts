import { useMemo, useState } from "react";

import { format, subMinutes } from "date-fns";

import { AssociationOption } from "@/components/common/association-popover/association-option";
import { AssociationChangeEnum } from "@/constants/associations";
import {
  AssociationType,
  TaskPriorityOptions,
  TaskTypeOptions,
} from "@/constants/tasks";
import { selectDateValue } from "@/constants/utils";
import { DealTaskCardProps } from "@/containers/deals/tasks/deal-task-card";
import { useTaskAssociationAssign } from "@/hooks/http-api/tasks/useTaskAssociationAssign";
import { useTaskAssociationRemove } from "@/hooks/http-api/tasks/useTaskAssociationRemove";
import { useTaskUpdateApi } from "@/hooks/http-api/tasks/useTaskUpdateApi";
import { DealTask } from "@/services/deals/ideals-service";
import { UpdateTaskRequestType } from "@/services/tasks/itasks-service";
import { combineDateAndTime, formatDateAndTime } from "@/utils/date";

interface Choice<T> {
  label: string;
  value: T;
  type?: string;
}

interface FormattedTaskDetail extends Omit<
  DealTask,
  "dueOn" | "remindAt" | "type" | "priority"
> {
  dueOn: Choice<Date>[];
  dueOnTime: Choice<string>[];
  type: Choice<string>[];
  priority: Choice<string>[];
  assignedTo: Choice<number>[];
  reminderDate: Choice<Date | number | string>[];
  reminderTime: Choice<string>[];
}

const formatTaskDetail = (taskData: DealTask) => {
  const dueOnTime = [
    {
      label: format(taskData.dueOn, "hh:mm a"),
      value: format(taskData.dueOn, "HH:mm"),
    },
  ];
  const dueOn = [
    {
      label: formatDateAndTime(taskData.dueOn),
      value: taskData.dueOn,
    },
  ];

  const taskType = TaskTypeOptions.find(
    (typeOption) => typeOption.value === taskData.type,
  );
  let type: Choice<string>[] = [];
  if (taskType) {
    type = [
      {
        label: taskType.label,
        value: taskType.value,
      },
    ];
  }

  const taskPriority = TaskPriorityOptions.find(
    (typePriority) => typePriority.value === taskData.priority,
  );
  let priority: Choice<string>[] = [];
  if (taskPriority) {
    priority = [
      {
        label: taskPriority.label,
        value: taskPriority.value,
      },
    ];
  }

  let assignedTo: Choice<number>[] = [];
  if (taskData.assignee) {
    assignedTo = [
      {
        value: taskData.assignee.id,
        label: `${taskData.assignee.firstName} ${taskData.assignee.lastName}`,
      },
    ];
  }
  let reminderDate: Choice<Date | number | string>[] = [];
  let reminderTime: Choice<string>[] = [];

  if (taskData.remindAt) {
    reminderDate = [
      {
        label: formatDateAndTime(taskData.remindAt),
        value: taskData.remindAt,
        type: selectDateValue,
      },
    ];

    reminderTime = [
      {
        label: format(taskData.remindAt, "hh:mm a"),
        value: format(taskData.remindAt, "HH:mm"),
      },
    ];
  }

  return {
    ...taskData,
    dueOn,
    dueOnTime,
    type,
    priority,
    assignedTo,
    reminderDate,
    reminderTime,
  };
};

export const useDealTaskCard = ({ task }: DealTaskCardProps) => {
  const [open, setOpen] = useState(false);
  const [taskDetail, setTaskDetail] = useState<FormattedTaskDetail>(() => {
    return formatTaskDetail(task);
  });
  const [editableFields, setEditableFields] = useState<Array<string>>([]);
  const [textInputValues, setTextInputValues] = useState({
    title: task.title,
    note: task.note,
  });

  const taskAssociations = useMemo(() => {
    const associationList: AssociationOption[] = [];
    taskDetail.associations.contacts?.forEach((contact) => {
      associationList.push({ ...contact, type: AssociationType.CONTACT });
    });
    taskDetail.associations.deals?.forEach((deal) => {
      associationList.push({ ...deal, type: AssociationType.DEAL });
    });
    taskDetail.associations.companies?.forEach((company) => {
      associationList.push({ ...company, type: AssociationType.COMPANY });
    });
    return associationList;
  }, [taskDetail.associations]);

  const { mutateAsync: handleTaskUpdate } = useTaskUpdateApi((params) => {
    if (params.dueOn) {
      const dueOnDate = new Date(params.dueOn);
      const dueOnTime = [
        {
          label: format(dueOnDate, "hh:mm a"),
          value: format(dueOnDate, "HH:mm"),
        },
      ];
      const dueOn = [
        {
          label: formatDateAndTime(dueOnDate),
          value: dueOnDate,
        },
      ];
      setTaskDetail((prev) => ({ ...prev, dueOn, dueOnTime }));
    } else if (params.remindAt) {
      const remindAtDate = new Date(params.remindAt);
      const reminderDate = [
        {
          label: formatDateAndTime(remindAtDate),
          value: remindAtDate,
          type: selectDateValue,
        },
      ];
      const reminderTime = [
        {
          label: format(remindAtDate, "hh:mm a"),
          value: format(remindAtDate, "HH:mm"),
        },
      ];
      setTaskDetail((prev) => ({ ...prev, reminderDate, reminderTime }));
    } else {
      setTaskDetail((prev) => ({
        ...prev,
        ...(params.title !== undefined ? { title: params.title } : {}),
        ...(params.note !== undefined ? { note: params.note } : {}),
        ...(params.type !== undefined
          ? { type: [{ label: params.type, value: params.type }] }
          : {}),
        ...(params.priority !== undefined
          ? { priority: [{ label: params.priority, value: params.priority }] }
          : {}),
        ...(params.status !== undefined ? { status: params.status } : {}),
      }));
    }
    setEditableFields([]);
  });

  const { mutate: handleAssociationAssign } = useTaskAssociationAssign(
    (response, params) => {
      const record = { ...params.data, associationId: response.id };
      switch (params.data.type) {
        case AssociationType.DEAL:
          setTaskDetail({
            ...taskDetail,
            associations: {
              ...taskDetail.associations,
              deals: [...(taskDetail.associations.deals || []), record],
            },
          });
          break;
        case AssociationType.COMPANY:
          setTaskDetail({
            ...taskDetail,
            associations: {
              ...taskDetail.associations,
              companies: [...(taskDetail.associations.companies || []), record],
            },
          });
          break;
        case AssociationType.CONTACT:
          setTaskDetail({
            ...taskDetail,
            associations: {
              ...taskDetail.associations,
              contacts: [...(taskDetail.associations.contacts || []), record],
            },
          });
          break;
        default:
          break;
      }
    },
  );

  const { mutate: handleAssociationRemove } = useTaskAssociationRemove(
    ({ associationId, data }) => {
      switch (data.type) {
        case AssociationType.DEAL: {
          const deals = taskDetail.associations.deals?.filter(
            (deal) => deal.associationId !== associationId,
          );
          setTaskDetail({
            ...taskDetail,
            associations: { ...taskDetail.associations, deals },
          });
          break;
        }
        case AssociationType.COMPANY: {
          const companies = taskDetail.associations.companies?.filter(
            (company) => company.associationId !== associationId,
          );
          setTaskDetail({
            ...taskDetail,
            associations: { ...taskDetail.associations, companies },
          });
          break;
        }
        case AssociationType.CONTACT: {
          const contacts = taskDetail.associations.contacts?.filter(
            (contact) => contact.associationId !== associationId,
          );
          setTaskDetail({
            ...taskDetail,
            associations: { ...taskDetail.associations, contacts },
          });
          break;
        }
        default:
          break;
      }
    },
  );

  const handleAssociationChange = (
    _values: AssociationOption[],
    data?: { action: AssociationChangeEnum; data: AssociationOption },
  ) => {
    if (!data) {
      return;
    }
    if (data.action === AssociationChangeEnum.selected) {
      handleAssociationAssign({
        id: taskDetail.id,
        trackableId: data.data.id,
        trackableType: data.data.type,
        data: data.data,
      });
    } else {
      let association = null;
      switch (data.data.type) {
        case AssociationType.COMPANY:
          association = taskDetail.associations.companies?.find(
            (association) => association.id === data.data.id,
          );
          break;
        case AssociationType.CONTACT:
          association = taskDetail.associations.contacts?.find(
            (association) => association.id === data.data.id,
          );
          break;
        case AssociationType.DEAL:
          association = taskDetail.associations.deals?.find(
            (association) => association.id === data.data.id,
          );
          break;
        default:
          break;
      }

      if (association?.associationId !== undefined) {
        handleAssociationRemove({
          id: taskDetail.id,
          associationId: association.associationId,
          data: data.data,
        });
      }
    }
  };

  const handleTaskOpen = () => {
    setOpen(!open);
    setEditableFields([]);
  };

  const handleFieldValueChange = async (fieldName: string, value: unknown) => {
    const payload: UpdateTaskRequestType = { id: task.id };
    const dateChoice = Array.isArray(value)
      ? (value[0] as Choice<Date | number | string> | undefined)
      : undefined;
    const stringChoice = Array.isArray(value)
      ? (value[0] as Choice<string> | undefined)
      : undefined;
    const numberChoice = Array.isArray(value)
      ? (value[0] as Choice<number> | undefined)
      : undefined;
    switch (fieldName) {
      case "title":
      case "note":
        if (typeof value === "string") {
          payload[fieldName] = value;
        }
        break;
      case "dueOn":
        if (dateChoice?.value instanceof Date) {
          payload.dueOn = combineDateAndTime(
            dateChoice.value,
            taskDetail.dueOnTime[0]?.value,
          ).toISOString();
        }
        break;
      case "dueOnTime":
        if (stringChoice) {
          payload.dueOn = combineDateAndTime(
            taskDetail.dueOn[0]?.value,
            stringChoice.value,
          ).toISOString();
        }
        break;
      case "reminderDate":
        if (
          dateChoice?.type === selectDateValue &&
          dateChoice.value instanceof Date
        ) {
          payload.remindAt = taskDetail.reminderTime[0]?.value
            ? combineDateAndTime(
                dateChoice.value,
                taskDetail.reminderTime[0]?.value,
              ).toISOString()
            : dateChoice.value.toISOString();
        } else if (typeof dateChoice?.value === "number") {
          payload.remindAt = subMinutes(
            taskDetail.dueOn[0]?.value,
            dateChoice.value,
          ).toISOString();
        }
        break;
      case "reminderTime":
        if (stringChoice && taskDetail.reminderDate[0]?.value instanceof Date) {
          payload.remindAt = combineDateAndTime(
            taskDetail.reminderDate[0].value,
            stringChoice.value,
          ).toISOString();
        }
        break;
      case "type":
        if (stringChoice) {
          payload.type = stringChoice.value;
        }
        break;
      case "priority":
        if (stringChoice) {
          payload.priority = stringChoice.value;
        }
        break;
      case "assignedTo":
        if (numberChoice) {
          payload.assignedTo = numberChoice.value;
        }
        break;
      case "status":
        if (typeof value === "string") {
          payload.status = value;
        }
        break;
      default:
        break;
    }
    await handleTaskUpdate(payload);
  };

  const handleFieldEdit = (fieldName: string) => {
    let fieldList: Array<string> = [];
    if (editableFields.includes(fieldName)) {
      const fieldList = editableFields.filter((field) => field !== fieldName);
      setEditableFields(fieldList);
    } else {
      setOpen(true);
      fieldList = [...editableFields, fieldName];
    }
    setEditableFields(fieldList);
  };

  const handleTextInputValues = (fieldName: string, value: string) => {
    setTextInputValues({ ...textInputValues, [fieldName]: value });
  };

  return {
    taskDetail,
    open,
    editableFields,
    handleTaskOpen,
    handleFieldEdit,
    handleTextInputValues,
    textInputValues,
    handleFieldValueChange,
    taskAssociations,
    handleAssociationChange,
  };
};
