import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateDealContactRoleService } from "@/services/deals/deals-service";
import {
  UpdateDealContactRoleRequestType,
  UpdateDealContactRoleResponseType,
} from "@/services/deals/ideals-service";

export const useDealContactRoleUpdateApi = (
  onSuccess?: (data: UpdateDealContactRoleResponseType) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation<
    UpdateDealContactRoleResponseType,
    Error,
    UpdateDealContactRoleRequestType
  >({
    mutationFn: updateDealContactRoleService,
    onSuccess: (data, params) => {
      queryClient.invalidateQueries({
        queryKey: ["deal-detail", params.dealId],
      });
      onSuccess?.(data);
    },
  });
};
