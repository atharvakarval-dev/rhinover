import { useMutation, useQueryClient } from "@tanstack/react-query";
import { convertLeadToDealService } from "@/services/leads/leads-service";
import {
  ConvertToDealRequestType,
  ConvertToDealResponseType,
} from "@/services/leads/ileads-service";

export const useLeadConvertApi = (
  onSuccess?: (data: ConvertToDealResponseType) => void,
) => {
  const queryClient = useQueryClient();
  return useMutation<
    ConvertToDealResponseType,
    Error,
    ConvertToDealRequestType
  >({
    mutationFn: convertLeadToDealService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leads-list'] });
      queryClient.invalidateQueries({ queryKey: ['leads-kanban'] });
      queryClient.invalidateQueries({ queryKey: ['lead-detail', data.lead.id] });
      queryClient.invalidateQueries({ queryKey: ['deals-list'] });
      queryClient.invalidateQueries({ queryKey: ['kanban-stage-deals'] });
      onSuccess?.(data);
    },
  });
};
