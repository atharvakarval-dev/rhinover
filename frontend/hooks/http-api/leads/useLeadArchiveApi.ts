import { useMutation, useQueryClient } from "@tanstack/react-query";
import { archiveLeadService } from "@/services/leads/leads-service";

export const useLeadArchiveApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: archiveLeadService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads-list'] });
      queryClient.invalidateQueries({ queryKey: ['leads-kanban'] });
      onSuccess?.();
    },
  });
};
