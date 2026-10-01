import { Response } from "@/config/http-api/http-api.d";
import { AssociationType, TaskType, TaskPriority } from "@/constants/tasks";
import { AssociationRecord } from "@/services/deals/ideals-service";

interface TaskAssociationDto {
  trackableId: number;
  trackableType: AssociationType;
}

export interface TaskCreateRequestType {
  title: string;
  type: string;
  priority: string;
  dueOn: string;
  reminder?: number;
  note?: string;
  assignedTo?: number;
  associations?: TaskAssociationDto[];
  recurrenceRule?: "Daily" | "Weekly" | "Monthly";
  recurrenceUntil?: string;
}

export type TaskCreateResponseType = Response<Record<string, unknown>>;

export interface FilterType {
  query?: string;
  type?: TaskType;
  priority?: TaskPriority;
  assignedTo?: number;
  mine?: boolean;
}

export interface TasksListRequestType {
  take: number;
  skip: number;
  filter?: FilterType;
}

export interface TaskDetailType {
  id: number;
  title: string;
  type: TaskType;
  priority: TaskPriority;
  dueOn: string;
  reminder?: number;
  note?: string;
  associations: {
    deals?: AssociationRecord[];
    contacts?: AssociationRecord[];
    companies?: AssociationRecord[];
  };
  createdAt: string;
  updatedAt: string;
  status: string;
  recurrenceRule?: "Daily" | "Weekly" | "Monthly" | null;
  recurrenceUntil?: string | null;
}

export type TasksListResponseType = Response<{
  tasks: TaskDetailType[];
  total: number;
}>;

export interface UpdateTaskRequestType {
  id: number;
  title?: string;
  type?: string;
  priority?: string;
  dueOn?: string;
  remindAt?: string | null;
  reminder?: number;
  note?: string;
  assignedTo?: number;
  status?: string;
  recurrenceRule?: "Daily" | "Weekly" | "Monthly" | null;
  recurrenceUntil?: string | null;
}

export type UpdateTaskResponseType = Response<Record<string, unknown>>;

export interface TaskDetailRequestType {
  id: string | undefined;
}

export interface TaskDeleteRequestType {
  id: number;
}

export type TaskDeleteResponseType = Response<Record<string, unknown>>;

export interface TaskQueueSummary {
  id: number;
  name: string;
  taskCount: number;
  createdAt: string;
}

export type TaskQueueListResponse = Response<{ queues: TaskQueueSummary[] }>;
export type TaskQueueTasksResponse = Response<{ tasks: TaskDetailType[] }>;

export interface TaskAssociationAssignRequestType {
  id: number;
  trackableId: number;
  trackableType: AssociationType;
  data: {
    id: number;
    type: AssociationType;
    name?: string;
    firstName?: string;
    lastName?: string;
  };
}

export type TaskAssociationAssignResponseType = Response<{
  id: number;
}>;

export interface TaskAssociationRemoveRequestType {
  id: number;
  associationId: number;
  data: {
    id: number;
    type: AssociationType;
    name?: string;
    firstName?: string;
    lastName?: string;
  };
}

export type TaskAssociationRemoveResponseType = Response<
  Record<string, unknown>
>;
