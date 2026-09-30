import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPipelineService } from "@/services/pipelines/pipelines-service";
import { CreatePipelineRequestType, CreatePipelineResponseType } from "@/services/pipelines/ipipelines-service";

export const usePipelineCreateApi = (onSuccess?: (data: CreatePipelineResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<CreatePipelineResponseType, Error, CreatePipelineRequestType>({
        mutationFn: createPipelineService,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['pipelines-list'] });
            queryClient.invalidateQueries({ queryKey: ['pipelines-search-list'] });
            onSuccess?.(data);
        },
    });
};