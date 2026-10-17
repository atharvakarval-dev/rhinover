import { Response } from "@/config/http-api/http-api.d";

export interface FilterType {
  query?: string;
}

export interface PipelineSearchedDetailType {
  id: number;
  name: string;
  stages: StageType[];
}

export interface PipelinesSearchResponseType {
  pipelines: PipelineSearchedDetailType[];
}

export interface StageType {
  id?: number;
  name: string;
  sequenceNo: number;
  probability: number;
  maxDwellHours?: number | null;
}

export interface PipelineDetailType {
  id: number;
  name: string;
  createdAt: string;
  stages: StageType[];
}

export interface PipelineType {
  id: number;
  name: string;
  stages: StageType[];
}

export interface PipelinesListRequestType {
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
  maxDwellHours?: number | null;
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
  id?: number;
}
export interface PipelineDetailResponseType {
  id: string;
  name: string;
  createdAt: string;
  stages: StageType[];
}
