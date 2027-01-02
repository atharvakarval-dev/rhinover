import { toast } from "sonner";
import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  archiveLeadService,
  permanentDeleteLeadService,
  restoreLeadService,
} from "@/services/leads/leads-service";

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
              await restoreLeadService(id);
              await refreshCrm(queryClient, "leads-list", "leads-kanban", "lead-detail");
              toast.success("Lead restored");
            } catch {
              toast.error("Could not restore the lead.");
            }
          },
        },
      });
      await refreshCrm(queryClient, "leads-list", "leads-kanban");
      onSuccess?.();
    },
  });
};

export const useLeadRestoreApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: restoreLeadService,
    onSuccess: async () => {
      toast.success("Lead restored");
      await refreshCrm(queryClient, "leads-list", "leads-kanban", "lead-detail");
      onSuccess?.();
    },
    onError: () => {
      toast.error("Could not restore the lead.");
    },
  });
};

export const useLeadPermanentDeleteApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: permanentDeleteLeadService,
    onSuccess: async () => {
      toast.success("Lead deleted permanently");
      await refreshCrm(queryClient, "leads-list", "leads-kanban");
      onSuccess?.();
    },
    onError: () => {
      toast.error("Could not delete the lead.");
    },
  });
};
