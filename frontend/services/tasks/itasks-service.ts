import { Response } from '@/config/http-api/http-api.d';
import { AssociationType, TaskType, TaskPriority } from '@/constants/tasks';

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
}

export type TaskCreateResponseType = Response<{}>;

export type FilterType = {
  query?: string;
  type?: TaskType;
  priority?: TaskPriority;
  assignedTo?: number;
}

export type TasksListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

type DealAssociation = {
  id: number;
  name: string;
}

type ContactAssociation = {
  id: number;
  firstName: string;
  lastName: string;
}

type ComapanyAssociation = {
  id: number;
  name: string;
}

export type TaskDetailType = {
  id: number;
  title: string;
  type: TaskType;
  priority: TaskPriority;
  dueOn: string;
  reminder?: number;
  note?: string;
  associations: {
    deals?: DealAssociation[];
    contacts?: ContactAssociation[];
    companies?: ComapanyAssociation[];
  };
  createdAt: string;
  updatedAt: string;
  status: string;
}

export type TasksListResponseType = Response<{
  tasks: TaskDetailType[];
  total: number;
}>;

export type UpdateTaskRequestType = {
  id: number;
  title?: string;
  type?: string;
  priority?: string;
  dueOn?: string;
  reminder?: number;
  note?: string;
  assignedTo?: number;
  isCompleted?: boolean;
  record?: any;
}

export type UpdateTaskResponseType = Response<{}>;

export type TaskDetailRequestType = {
  id: string | undefined;
}

export type TaskDeleteRequestType = {
  id: number;
};

export type TaskDeleteResponseType = Response<{}>;

export interface TaskAssociationAssignRequestType {
  id: number;
  trackableId: number;
  trackableType: AssociationType;
}

export type TaskAssociationAssignResponseType = Response<{
  id: number;
}>;

export interface TaskAssociationRemoveRequestType {
  id: number;
  associationId: number;
}

export type TaskAssociationRemoveResponseType = Response<{}>;
