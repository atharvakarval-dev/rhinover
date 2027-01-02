import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from '@tanstack/react-query';

import { archiveContactService } from '@/services/contacts/contacts-service';

export const useContactRestoreApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.post("contacts/" + id + "/restore");
    },
    onSuccess: async () => {
      toast.success("Contact restored");
      await refreshCrm(queryClient, "contacts-list");
    },
    onError: () => {
      toast.error("Could not restore the contact.");
    },
  });
};

export const useContactArchiveApi = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: archiveContactService,
    onSuccess: async (_, id) => {
      toast("Contact archived", {
        duration: 10000,
        action: {
          label: "Undo",
          onClick: async () => {
            try {
              await api.post("contacts/" + id + "/restore");
              await refreshCrm(queryClient, "contacts-list");
              toast.success("Restored");
            } catch {
              toast.error("Could not restore the record.");
            }
          },
        },
      });
      await refreshCrm(queryClient, "contacts-list");
    },
  });
};
