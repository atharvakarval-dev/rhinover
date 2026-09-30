import { Response } from '@/config/http-api/http-api.d';

export type FilterType = {
  query?: string;
}

export type PipelineSearchedDetailType = {
    id: number;
    name: string;
    stages: StageType[];
}

export type PipelinesSearchResponseType = {
  pipelines: PipelineSearchedDetailType[];
}

export type StageType = {
  id: number;
  name: string;
  sequenceNo: number;
  probability: number;
}

export type PipelineDetailType = {
  id: number;
  name: string;
  createdAt: string;
  stages: StageType[];
}

export type PipelineType = {
    id: number;
    name: string;
    stages: StageType[];
}

export type PipelinesListRequestType = {
  take: number;
  skip: number;
  filter?: FilterType;
}

export type PipelinesListResponseType = Response<{
  pipelines: PipelineDetailType[];
  total: number;
}>;

export interface StageRequestType {
  id?: number;
  name: string;
  sequenceNo: number;
}

export interface CreatePipelineRequestType {
  name: string;
  stages?: StageRequestType[];
}

export type CreatePipelineResponseType = Response<{
  message: string;
}>;

export interface UpdatePipelineRequestType {
  id: number;
  name: string;
  stages: StageRequestType[];
}

export type UpdatePipelineResponseType = Response<{
  message: string;
}>;

export interface PipelineDetailRequestType {
  id: number;
}
export interface PipelineDetailResponseType {
  id: string;
  name: string;
  createdAt: string;
  stages: StageType[];
}
