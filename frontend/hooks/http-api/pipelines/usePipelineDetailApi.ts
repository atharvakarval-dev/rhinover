import { useQuery } from "@tanstack/react-query";
import { fetchPipelineDetailService } from "@/services/pipelines/pipelines-service";
import { PipelineDetailRequestType, PipelineDetailResponseType } from "@/services/pipelines/ipipelines-service";

export const usePipelineDetailApi = (params: PipelineDetailRequestType) => {
  return useQuery<PipelineDetailResponseType, Error>({
    queryKey: ['pipeline-detail', params],
    queryFn: () => fetchPipelineDetailService(params),
    enabled: !!params.id,
  });
};