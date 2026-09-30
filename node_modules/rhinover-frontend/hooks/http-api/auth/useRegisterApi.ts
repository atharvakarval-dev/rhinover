import { registerService } from "@/services/auth-service/auth-service";
import { RegisterRequestType, RegisterResponseType } from "@/services/auth-service/iauth-service";
import { toastMessage } from "@/utils/toast-message";
import { useMutation } from "@tanstack/react-query";

export const useRegisterApi = (onSuccess: () => void ) => {
    return useMutation<RegisterResponseType, Error, RegisterRequestType>({
        mutationFn: registerService,
        onSuccess,
        onError: (error) => {
            toastMessage.error(error.message);
        }
    });
}