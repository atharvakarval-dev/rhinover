import { useMemo, useState } from "react";

import { format, subMinutes } from "date-fns";

import { AssociationChangeEnum } from "@/constants/associations";
import { AssociationType, TaskPriorityOptions, TaskTypeOptions } from "@/constants/tasks";
import { selectDateValue } from "@/constants/utils";
import { DealTaskCardProps } from "@/containers/deals/tasks/deal-task-card";
import { useTaskAssociationAssign } from "@/hooks/http-api/tasks/useTaskAssociationAssign";
import { useTaskAssociationRemove } from "@/hooks/http-api/tasks/useTaskAssociationRemove";
import { useTaskUpdateApi } from "@/hooks/http-api/tasks/useTaskUpdateApi";
import { DealTask } from "@/services/deals/ideals-service";
import { combineDateAndTime, formatDateAndTime } from "@/utils/date";

const formatTaskDetail = (taskData: DealTask) => {
    const dueOnTime = [{
      label: format(taskData.dueOn, 'hh:mm a'),
      value: format(taskData.dueOn, 'HH:mm'),
    }];
    const dueOn = [{
      label: formatDateAndTime(taskData.dueOn),
      value: taskData.dueOn,
    }];

    const taskType = TaskTypeOptions.find((typeOption) => typeOption.value === taskData.type);
    let type = [];
    if(taskType) {
      type = [{
        label: taskType.label,
        value: taskType.value,
      }];
    }

    const taskPriority = TaskPriorityOptions.find(
      (typePriority) => typePriority.value === taskData.priority
    );
    let priority = [];
    if(taskPriority) {
      priority = [{
        label: taskPriority.label,
        value: taskPriority.value,
      }];
    }

    let assignedTo = [];
    if(taskData.assignee) {
      assignedTo = [{
        value: taskData.assignee.id,
        label: `${taskData.assignee.firstName} ${taskData.assignee.lastName}`
      }]
    }
    let reminderDate = [];
    let reminderTime = [];

    if(taskData.remindAt) {
      reminderDate = [{
        label: formatDateAndTime(taskData.remindAt),
        value: taskData.remindAt,
        type: selectDateValue,
      }];

      reminderTime = [{
        label: format(taskData.remindAt, 'hh:mm a'),
        value: format(taskData.remindAt, 'HH:mm'),
      }];
    }

    return {
      ...taskData, dueOn, dueOnTime, type, priority, assignedTo, reminderDate, reminderTime
    };
  }

export const useDealTaskCard = ({ task }: DealTaskCardProps) => {
  const [open, setOpen] = useState(false);
  const [taskDetail, setTaskDetail] = useState(() => {
    return formatTaskDetail(task);
  });
  const [editableFields, setEditableFields] = useState<Array<string>>([]);
  const [textInputValues, setTextInputValues] = useState({ title: task.title, note: task.note });

  const taskAssociations = useMemo(() => {
    let associationList: any = [];
    taskDetail.associations.contacts?.forEach((contact) => {
      associationList = [...associationList, {...contact, type: AssociationType.CONTACT}];
    })
    taskDetail.associations.deals?.forEach((deal) => {
      associationList = [...associationList, {...deal, type: AssociationType.DEAL}];
    })
    taskDetail.associations.companies?.forEach((company) => {
      associationList = [...associationList, {...company, type: AssociationType.COMPANY}];
    })
    return associationList;
  }, [taskDetail.associations]);

  const { mutateAsync: handleTaskUpdate } = useTaskUpdateApi((params) => {
    if(params.dueOn) {
      const dueOnTime = [{
        label: format(params.dueOn, 'hh:mm a'),
        value: format(params.dueOn, 'HH:mm'),
      }];
      const dueOn = [{
        label: formatDateAndTime(params.dueOn),
        value: params.dueOn,
      }];
      setTaskDetail((prev) => ({ ...prev, dueOn, dueOnTime }))

    } else if (params.remindAt) {
      const reminderDate = [{
        label: formatDateAndTime(params.remindAt),
        value: params.remindAt,
        type: selectDateValue,
      }];
      const reminderTime = [{
        label: format(params.remindAt, 'hh:mm a'),
        value: format(params.remindAt, 'HH:mm'),
      }];
      setTaskDetail((prev) => ({ ...prev, reminderDate, reminderTime }));

    } else {
      setTaskDetail((prev) => ({ ...prev, ...params.record }))
    }
    setEditableFields([]);
  });

  const { mutate: handleAssociationAssign } = useTaskAssociationAssign((response, params) => {
    const record = { ...params.data, associationId: response.id };
    switch (params.data.type) {
      case AssociationType.DEAL:
        setTaskDetail({
          ...taskDetail,
          associations: {
            ...taskDetail.associations,
            deals: [...(taskDetail.associations.deals || []), record]
          }
        });
        break;
      case AssociationType.COMPANY:
        setTaskDetail({
          ...taskDetail,
          associations: {
            ...taskDetail.associations,
            companies: [...(taskDetail.associations.companies || []), record]
          }
        });
        break;
      case AssociationType.CONTACT:
        setTaskDetail({
          ...taskDetail,
          associations: {
            ...taskDetail.associations,
            contacts: [...(taskDetail.associations.contacts || []), record]
          }
        });
        break;
      default:
        break;
    }
  })

  const { mutate: handleAssociationRemove } = useTaskAssociationRemove((
    { associationId, data }
  ) => {
    switch (data.type) {
      case AssociationType.DEAL: {
        const deals = taskDetail.associations.deals?.filter(
          (deal) => deal.associationId !== associationId
        );
        setTaskDetail({ ...taskDetail, associations: { ...taskDetail.associations, deals } });
        break;
      }
      case AssociationType.COMPANY:{
        const companies = taskDetail.associations.companies?.filter(
          (company) => company.associationId !== associationId
        );
        setTaskDetail({ ...taskDetail, associations: { ...taskDetail.associations, companies } });
        break;
      }
      case AssociationType.CONTACT:{
        const contacts = taskDetail.associations.contacts?.filter(
          (contact) => contact.associationId !== associationId
        );
        setTaskDetail({ ...taskDetail, associations: { ...taskDetail.associations, contacts } });
        break;
      }
      default:
        break;
    }
  })

  const handleAssociationChange = (_values, data) => {
    if(data.action === AssociationChangeEnum.selected) {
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
            (association) => association.id === data.data.id
          );
          break;
        case AssociationType.CONTACT:
          association = taskDetail.associations.contacts?.find(
            (association) => association.id === data.data.id
          );
          break;
        case AssociationType.DEAL:
          association = taskDetail.associations.deals?.find(
            (association) => association.id === data.data.id
          );
          break;
        default:
          break;
      }

      handleAssociationRemove({
        id: taskDetail.id, associationId: association?.associationId, data: data.data
      });
    }
  }

  const handleTaskOpen = () => {
    setOpen(!open);
    setEditableFields([]);
  }

  const handleFieldValueChange = async (fieldName: string, value: any) => {
    const payload: any = {};
    switch (fieldName) {
      case 'title':
      case 'note':
        payload[fieldName] = value;
        break;
      case 'dueOn':
        payload.dueOn = combineDateAndTime(value[0].value, taskDetail.dueOnTime[0]?.value);
        break;
      case 'dueOnTime':
        payload.dueOn = combineDateAndTime(taskDetail.dueOn[0]?.value, value[0].value);
        break;
      case 'reminderDate':
        if(value[0].type === selectDateValue) {
          payload.remindAt = taskDetail.reminderTime[0]?.value
            ? combineDateAndTime(value[0].value, taskDetail.reminderTime[0]?.value)
            : value[0].value;
        } else {
          payload.remindAt = subMinutes(taskDetail.dueOn[0]?.value, value[0].value);
        }
        break;
      case 'reminderTime':
        payload.remindAt = combineDateAndTime(taskDetail.reminderDate[0]?.value, value[0].value);
        break;
      case 'type':
        payload.type = value[0].value;
        break;
      case 'priority':
        payload.priority = value[0].value;
        break;
      case 'assignedTo':
        payload.assignedTo = value[0].value;
        break;
      default:
        break;
    }
    await handleTaskUpdate({ id: task.id, record: { [fieldName]: value }, ...payload });
  }

  const handleFieldEdit = (fieldName: string) => {
    let fieldList: Array<string> = [];
    if(editableFields.includes(fieldName)) {
      const fieldList = editableFields.filter((field) => field !== fieldName);
      setEditableFields(fieldList);
    } else {
      setOpen(true);
      fieldList = [...editableFields, fieldName]
    }
    setEditableFields(fieldList);
  }

  const handleTextInputValues = (fieldName: string, value: string) => {
    setTextInputValues({ ...textInputValues, [fieldName]: value });
  }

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
}