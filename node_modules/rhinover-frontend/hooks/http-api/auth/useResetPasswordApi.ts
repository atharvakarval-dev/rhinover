import { resetPasswordService } from "@/services/auth-service/auth-service";
import { ResetPasswordRequestType, ResetPasswordResponseType } from "@/services/auth-service/iauth-service";
import { useMutation } from "@tanstack/react-query";

export const useResetPasswordApi = (onSuccess: (response: ResetPasswordResponseType) => void ) => {
    return useMutation<ResetPasswordResponseType, Error, ResetPasswordRequestType>({
        mutationFn: resetPasswordService,
        onSuccess
    });
}