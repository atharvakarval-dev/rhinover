import { useMutation, useQueryClient } from "@tanstack/react-query";

import { CreateUserRequestType, CreateUserResponseType } from "@/services/users/iusers-service";
import { createUserService } from "@/services/users/users-service";

export const useUserCreateApi = (onSuccess: (data: CreateUserResponseType) => void) => {
    const queryClient = useQueryClient();
    return useMutation<CreateUserResponseType, Error, CreateUserRequestType>({
        mutationFn: createUserService,
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['users-list'] });
            queryClient.invalidateQueries({ queryKey: ['workspace-roles'] });
            onSuccess(data);
        },
    });
};