import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import {
  PipelinesListRequestType,
  PipelinesListResponseType,
  CreatePipelineRequestType,
  CreatePipelineResponseType,
  PipelineDetailRequestType,
  PipelineDetailResponseType,
  UpdatePipelineRequestType,
  UpdatePipelineResponseType,
  FilterType,
  PipelinesSearchResponseType,
} from "./ipipelines-service";

export const pipelineListService = (
  parameter: PipelinesListRequestType,
): Promise<PipelinesListResponseType> =>
  handleRequest("get", apiEndpoints.pipelines, parameter);

export const pipelineSearchService = (
  parameter: FilterType,
): Promise<PipelinesSearchResponseType> =>
  handleRequest("get", apiEndpoints.pipelinesSearch, parameter);

export const createPipelineService = (
  parameter: CreatePipelineRequestType,
): Promise<CreatePipelineResponseType> =>
  handleRequest("post", apiEndpoints.pipelines, parameter);

export const updatePipelineService = ({
  id,
  ...parameter
}: UpdatePipelineRequestType): Promise<UpdatePipelineResponseType> =>
  handleRequest("put", `${apiEndpoints.pipelines}/${id}`, parameter);

export const fetchPipelineDetailService = (
  parameter: PipelineDetailRequestType,
): Promise<PipelineDetailResponseType> =>
  handleRequest("get", `${apiEndpoints.pipelines}/${parameter.id}`);
