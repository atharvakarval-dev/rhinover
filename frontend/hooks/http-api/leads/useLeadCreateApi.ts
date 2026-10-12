import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createLeadService } from "@/services/leads/leads-service";
import {
  CreateLeadRequestType,
  LeadType,
} from "@/services/leads/ileads-service";

export const useLeadCreateApi = (onSuccess?: (data: LeadType) => void) => {
  const queryClient = useQueryClient();
  return useMutation<LeadType, Error, CreateLeadRequestType>({
    mutationFn: createLeadService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['leads-list'] });
      queryClient.invalidateQueries({ queryKey: ['leads-kanban'] });
      onSuccess?.(data);
    },
  });
};
