import { useMutation, useQueryClient } from "@tanstack/react-query";

import { createInteractionService } from "@/services/activities/interaction-service";
import type {
  InteractionRequest,
  InteractionResponse,
} from "@/services/activities/timeline-types";

export const useCreateInteractionApi = () => {
  const queryClient = useQueryClient();
  return useMutation<InteractionResponse, Error, InteractionRequest>({
    mutationFn: createInteractionService,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["activity-timeline"] });
      void queryClient.invalidateQueries({ queryKey: ["activities"] });
    },
  });
};
