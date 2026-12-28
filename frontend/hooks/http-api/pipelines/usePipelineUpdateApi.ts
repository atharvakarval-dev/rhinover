import { useMutation, useQueryClient } from "@tanstack/react-query";

import {  UpdatePipelineRequestType, UpdatePipelineResponseType } from "@/services/pipelines/ipipelines-service";
import { updatePipelineService } from "@/services/pipelines/pipelines-service";

export const usePipelineUpdateApi = (onSuccess?: (data: UpdatePipelineResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<UpdatePipelineResponseType, Error, UpdatePipelineRequestType>({
        mutationFn: updatePipelineService,
        onSuccess: async (data) => {
            await Promise.all([
                queryClient.invalidateQueries({ queryKey: ["pipeline-detail"] }),
                queryClient.invalidateQueries({ queryKey: ["pipelines-list"] }),
                queryClient.invalidateQueries({ queryKey: ["pipelines-search-list"] }),
            ]);
            onSuccess?.(data);
        },
    });
};
