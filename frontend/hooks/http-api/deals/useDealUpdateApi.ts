import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateDealService } from "@/services/deals/deals-service";
import {
  DealsUpdateRequestType,
  DealsUpdateResponseType,
} from "@/services/deals/ideals-service";

interface DealUpdateApiType {
  onSuccess?: (
    response: DealsUpdateResponseType,
    requestParams: DealsUpdateRequestType,
  ) => void;
  onError?: (error: Error, requestParams: DealsUpdateRequestType) => void;
  enableStageDealsReload?: boolean;
}

export const useDealUpdateApi = ({
  enableStageDealsReload = false,
  ...params
}: DealUpdateApiType = {}) => {
  const queryClient = useQueryClient();

  return useMutation<DealsUpdateResponseType, Error, DealsUpdateRequestType>({
    mutationFn: updateDealService,
    onSuccess: (response, requestParams) => {
      if (params.onSuccess) {
        params.onSuccess(response, requestParams);
      }

      if (!enableStageDealsReload) {
        // queryClient.invalidateQueries({ queryKey: ['deals-kanban-list'] });
        queryClient.invalidateQueries({
          queryKey: ["deal-detail", requestParams.id],
        });
      }
    },
    onError: (error, requestParams) => {
      if (params.onError) {
        params.onError(error, requestParams);
      }

      if (enableStageDealsReload) {
        queryClient.invalidateQueries({
          queryKey: ["kanban-stage-deals", requestParams.stageId],
        });
        queryClient.invalidateQueries({
          queryKey: ["kanban-stage-deals", requestParams.fromStageId],
        });
      }
    },
  });
};
