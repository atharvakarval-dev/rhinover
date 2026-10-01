import { useMutation } from "@tanstack/react-query";

import { resetPasswordService } from "@/services/auth-service/auth-service";
import { ResetPasswordRequestType, ResetPasswordResponseType } from "@/services/auth-service/iauth-service";

export const useResetPasswordApi = (onSuccess: (response: ResetPasswordResponseType) => void ) => {
    return useMutation<ResetPasswordResponseType, Error, ResetPasswordRequestType>({
        mutationFn: resetPasswordService,
        onSuccess
    });
}