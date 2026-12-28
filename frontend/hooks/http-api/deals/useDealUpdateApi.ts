import { useMutation, useQueryClient, QueryKey } from "@tanstack/react-query";
import { updateDealService } from "@/services/deals/deals-service";
import {
  DealsUpdateRequestType, DealsUpdateResponseType, StageDealsResponseType,
} from "@/services/deals/ideals-service";
import { moveDealInStagePage } from "@/utils/kanban-deals";

interface DealUpdateApiType {
  onSuccess?: (response: DealsUpdateResponseType, request: DealsUpdateRequestType) => void;
  onError?: (error: Error, request: DealsUpdateRequestType) => void;
  enableStageDealsReload?: boolean;
}

type Snapshot = [QueryKey, StageDealsResponseType | undefined];

export const useDealUpdateApi = (options: DealUpdateApiType = {}) => {
  const client = useQueryClient();
  return useMutation<DealsUpdateResponseType, Error, DealsUpdateRequestType, Snapshot[]>({
    mutationFn: updateDealService,
    onMutate: async (request) => {
      if (!options.enableStageDealsReload || !request.fromStageId || !request.stageId) return [];
      const stageIds = [request.fromStageId, request.stageId];
      const matches = (query: { queryKey: QueryKey }) =>
        query.queryKey[0] === "kanban-stage-deals" && stageIds.includes(Number(query.queryKey[1]));
      await client.cancelQueries({ predicate: matches });
      const snapshots = client.getQueriesData<StageDealsResponseType>({ predicate: matches });
      const deal = snapshots
        .filter(([key]) => key[1] === request.fromStageId)
        .flatMap(([, page]) => page?.deals ?? [])
        .find((item) => item.id === request.id);
      if (!deal) return snapshots;

      for (const [key, page] of snapshots) {
        if (!page) continue;
        const limit = typeof key[2] === "number" ? key[2] : page.deals.length + 1;
        const search = typeof key[3] === "string" ? key[3] : undefined;
        client.setQueryData(key, moveDealInStagePage(
          page, deal, Number(key[1]), request.fromStageId, request.stageId, limit, search,
        ));
      }
      return snapshots;
    },
    onSuccess: (response, request) => {
      void client.invalidateQueries({ queryKey: ["deal-detail", request.id] });
      void client.invalidateQueries({ queryKey: ["deals-list"] });
      void client.invalidateQueries({
        predicate: (query) => query.queryKey[0] === "kanban-stage-deals" &&
          (query.queryKey[1] === request.stageId || query.queryKey[1] === request.fromStageId ||
            (query.state.data as StageDealsResponseType | undefined)?.deals?.some((deal) => deal.id === request.id) === true),
      });
      options.onSuccess?.(response, request);
    },
    onError: (error, request, snapshots) => {
      snapshots?.forEach(([key, page]) => {
        if (page) client.setQueryData(key, page);
      });
      options.onError?.(error, request);
    },
  });
};
