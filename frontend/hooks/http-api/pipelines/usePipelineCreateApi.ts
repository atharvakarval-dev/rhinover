import { refreshCrm } from "../refresh-crm";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  CreatePipelineRequestType,
  CreatePipelineResponseType,
} from "@/services/pipelines/ipipelines-service";
import { createPipelineService } from "@/services/pipelines/pipelines-service";

export const usePipelineCreateApi = (
  onSuccess?: (data: CreatePipelineResponseType) => void,
  onError?: (error: Error) => void,
) => {
  const queryClient = useQueryClient();

  return useMutation<CreatePipelineResponseType, Error, CreatePipelineRequestType>({
    mutationFn: createPipelineService,
    onSuccess: async (data) => {
      await refreshCrm(queryClient, "pipelines-list", "pipelines-search-list");
      onSuccess?.(data);
    },
    onError: (error) => {
      onError?.(error);
    },
  });
};
