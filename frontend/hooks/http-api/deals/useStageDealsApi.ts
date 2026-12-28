import { useQuery } from "@tanstack/react-query";
import { stageDealsService } from "@/services/deals/deals-service";
import { StageDealsRequestType, StageDealsResponseType } from "@/services/deals/ideals-service";

export const useStageDealsApi = (parameter: StageDealsRequestType, enabled = true) =>
  useQuery<StageDealsResponseType, Error>({
    queryKey: ["kanban-stage-deals", parameter.filter?.stageId, parameter.take, parameter.filter?.query],
    queryFn: () => stageDealsService(parameter),
    enabled,
    staleTime: 15_000,
    refetchInterval: 45_000,
    refetchOnWindowFocus: true,
    placeholderData: (previous, previousQuery) =>
      previousQuery?.queryKey[1] === parameter.filter?.stageId &&
      previousQuery?.queryKey[3] === parameter.filter?.query
        ? previous : undefined,
  });
