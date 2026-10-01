import { useQuery } from "@tanstack/react-query";

import { PipelinesListRequestType, PipelinesListResponseType } from "@/services/pipelines/ipipelines-service";
import { pipelineListService } from "@/services/pipelines/pipelines-service";

export const usePipelineListApi = (parameter: PipelinesListRequestType) => {
  return useQuery<PipelinesListResponseType, Error>({
    queryKey: ['pipelines-list', parameter],
    queryFn: () => pipelineListService(parameter),
  });
};