import { api } from "@/config/http-api/http-api";
import { toast } from "sonner";
import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { archiveLeadService } from "@/services/leads/leads-service";

export const useLeadArchiveApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: archiveLeadService,
    onSuccess: async (_, id) => {
      toast("Lead archived", {
        duration: 10000,
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await api.post("leads/" + id + "/restore");
              await refreshCrm(queryClient, "leads-list", "leads-kanban", "lead-detail");
            } catch { toast.error("Could not restore the lead."); }
          },
        },
      });
      await refreshCrm(queryClient, "leads-list", "leads-kanban");
      onSuccess?.();
    },
  });
};
