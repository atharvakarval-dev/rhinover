import { useQuery } from "@tanstack/react-query";

import { stageDealsService } from "@/services/deals/deals-service";
import { StageDealsRequestType, StageDealsResponseType } from "@/services/deals/ideals-service";

export const useStageDealsApi = (parameter: StageDealsRequestType) => {
    return useQuery<StageDealsResponseType, Error>({
    queryKey: ['kanban-stage-deals', parameter.filter?.stageId],
    queryFn: () => stageDealsService(parameter),
  });
}
