import { useMutation, useQueryClient } from "@tanstack/react-query";
import { updatePipelineService } from "@/services/pipelines/pipelines-service";
import {  UpdatePipelineRequestType, UpdatePipelineResponseType } from "@/services/pipelines/ipipelines-service";

export const usePipelineUpdateApi = (onSuccess?: (data: UpdatePipelineResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<UpdatePipelineResponseType, Error, UpdatePipelineRequestType>({
        mutationFn: updatePipelineService,
        onSuccess: (data) => {
            // queryClient.invalidateQueries({ queryKey: ['pipeline-detail'] });
            onSuccess?.(data);
        },
    });
};