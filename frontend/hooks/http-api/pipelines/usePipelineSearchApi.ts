import { useQuery } from "@tanstack/react-query";

import { FilterType, PipelinesSearchResponseType } from "@/services/pipelines/ipipelines-service";
import { pipelineSearchService } from "@/services/pipelines/pipelines-service";

export const usePipelinesSearchApi = (parameter: FilterType, enabled: boolean) => {
  return useQuery<PipelinesSearchResponseType, Error>({
    queryKey: ['pipelines-search-list', parameter],
    queryFn: () => pipelineSearchService(parameter),
    enabled
  });
};
