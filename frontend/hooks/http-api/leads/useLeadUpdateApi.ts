import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updateLeadService } from "@/services/leads/leads-service";
import {
  LeadType,
  UpdateLeadRequestType,
} from "@/services/leads/ileads-service";

export const useLeadUpdateApi = (onSuccess?: (data: LeadType) => void) => {
  const queryClient = useQueryClient();
  return useMutation<LeadType, Error, UpdateLeadRequestType>({
    mutationFn: updateLeadService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leads-list'] });
      queryClient.invalidateQueries({ queryKey: ['leads-kanban'] });
      queryClient.invalidateQueries({ queryKey: ['lead-detail', data.id] });
      onSuccess?.(data);
    },
  });
};
