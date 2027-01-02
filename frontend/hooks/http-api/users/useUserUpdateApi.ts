import { useMutation, useQueryClient } from "@tanstack/react-query";

import { UpdateUserRequestType, UpdateUserResponseType } from "@/services/users/iusers-service";
import { updateUserService } from "@/services/users/users-service";

export const useUserUpdateApi = (onSuccess?: (data: UpdateUserResponseType) => void) => {
    const queryClient = useQueryClient();

    return useMutation<UpdateUserResponseType, Error, UpdateUserRequestType>({
        mutationFn: updateUserService,
        onSuccess: (data, params) => {
            queryClient.invalidateQueries({ queryKey: ['users-list'] });
            queryClient.invalidateQueries({ queryKey: ['workspace-roles'] });
            queryClient.invalidateQueries({ queryKey: ['user-detail', params.id] });
            queryClient.invalidateQueries({ queryKey: ['current-user-details'] });
            onSuccess?.(data);
        },
    });
};