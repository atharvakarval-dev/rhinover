import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { archiveCompanyService } from '@/services/companies/companies-service';

export const useCompanyRestoreApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.post("companies/" + id + "/restore");
    },
    onSuccess: async () => {
      toast.success("Company restored");
      await refreshCrm(queryClient, "companies-list");
    },
    onError: () => {
      toast.error("Could not restore the company.");
    },
  });
};

export const useCompanyArchiveApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveCompanyService,
    onSuccess: async (_, id) => {
      toast("Company archived", {
        duration: 10000,
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await api.post("companies/" + id + "/restore");
              await refreshCrm(queryClient, "companies-list");
              toast.success("Restored");
            } catch {
              toast.error("Could not restore the record.");
            }
          },
        },
      });
      await refreshCrm(queryClient, "companies-list");
    },
  });
};
