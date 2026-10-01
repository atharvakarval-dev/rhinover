import { useMutation, useQueryClient } from "@tanstack/react-query";

import { trackEmailClickService } from "@/services/emails/emails-service";
import { TrackEmailClickRequestType, TrackEmailClickResponseType } from "@/services/emails/iemails-service";

export const useTrackEmailClickApi = (onSuccess?: (data: TrackEmailClickResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<TrackEmailClickResponseType, Error, TrackEmailClickRequestType>({
        mutationFn: trackEmailClickService,
        onSuccess: (data, params) => {
            queryClient.invalidateQueries({ queryKey: ['emails-list'] });
            queryClient.invalidateQueries({ queryKey: ['email-detail', params.id] });
            onSuccess?.(data);
        },
    });
};
