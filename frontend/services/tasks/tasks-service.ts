import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import {
  TaskCreateRequestType,
  TaskCreateResponseType,
  TasksListRequestType,
  TasksListResponseType,
  UpdateTaskRequestType,
  UpdateTaskResponseType,
  TaskDetailType,
  TaskDeleteRequestType,
  TaskDeleteResponseType,
  TaskAssociationAssignRequestType,
  TaskAssociationAssignResponseType,
  TaskAssociationRemoveRequestType,
  TaskAssociationRemoveResponseType,
  TaskQueueListResponse,
  TaskQueueTasksResponse,
} from "./itasks-service";

export const taskCreateService = (
  body: TaskCreateRequestType,
): Promise<TaskCreateResponseType> =>
  handleRequest<TaskCreateResponseType, TaskCreateRequestType>(
    "post",
    apiEndpoints.tasks,
    body,
  );

export const tasksListService = (
  parameter: TasksListRequestType,
): Promise<TasksListResponseType> => {
  const { mine, ...filters } = parameter.filter ?? {};
  const requestParams = {
    ...parameter,
    ...(Object.keys(filters).length
      ? { filter: filters }
      : { filter: undefined }),
  };
  return handleRequest(
    "get",
    mine ? `${apiEndpoints.tasks}/my` : apiEndpoints.tasks,
    requestParams,
  );
};

export const fetchTaskDetailService = (id: number): Promise<TaskDetailType> =>
  handleRequest("get", `${apiEndpoints.tasks}/${id}`);

export const updateTaskService = ({
  id,
  ...parameter
}: UpdateTaskRequestType): Promise<UpdateTaskResponseType> =>
  handleRequest("patch", `${apiEndpoints.tasks}/${id}`, parameter);

export const taskDeleteService = ({
  id,
}: TaskDeleteRequestType): Promise<TaskDeleteResponseType> =>
  handleRequest("delete", `${apiEndpoints.tasks}/${id}`);

export const taskAssociationAssignService = ({
  id,
  trackableId,
  trackableType,
}: TaskAssociationAssignRequestType): Promise<TaskAssociationAssignResponseType> =>
  handleRequest<
    TaskAssociationAssignResponseType,
    Pick<TaskAssociationAssignRequestType, "trackableId" | "trackableType">
  >("post", `${apiEndpoints.tasks}/${id}/associations`, {
    trackableId,
    trackableType,
  });

export const taskAssociationRemoveService = (
  body: TaskAssociationRemoveRequestType,
): Promise<TaskAssociationRemoveResponseType> =>
  handleRequest(
    "delete",
    `${apiEndpoints.tasks}/${body.id}/associations/${body.associationId}`,
  );

export const taskQueuesService = (): Promise<TaskQueueListResponse> =>
  handleRequest("get", `${apiEndpoints.tasks}/queues`);

export const createTaskQueueService = (
  name: string,
): Promise<Record<string, unknown>> =>
  handleRequest("post", `${apiEndpoints.tasks}/queues`, { name });

export const taskQueueTasksService = (
  queueId: number,
): Promise<TaskQueueTasksResponse> =>
  handleRequest("get", `${apiEndpoints.tasks}/queues/${queueId}/tasks`);

export const addTaskToQueueService = (
  queueId: number,
  taskId: number,
): Promise<Record<string, unknown>> =>
  handleRequest("post", `${apiEndpoints.tasks}/queues/${queueId}/tasks`, {
    taskId,
  });

export const removeTaskFromQueueService = (
  queueId: number,
  taskId: number,
): Promise<Record<string, unknown>> =>
  handleRequest(
    "delete",
    `${apiEndpoints.tasks}/queues/${queueId}/tasks/${taskId}`,
  );
