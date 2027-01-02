import { refreshCrm } from "../refresh-crm";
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
    onSuccess: async (data) => {
      await refreshCrm(queryClient, "leads-list", "leads-kanban");
      onSuccess?.(data);
    },
  });
};
