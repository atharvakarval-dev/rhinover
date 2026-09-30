import { changePasswordService } from "@/services/auth-service/auth-service";
import { ChangePasswordRequestType, ChangePasswordResponseType} from "@/services/auth-service/iauth-service";
import { useMutation } from "@tanstack/react-query";

export const useChangePasswordApi = (onSuccess: (response: ChangePasswordResponseType) => void ) => {
    return useMutation<ChangePasswordResponseType, Error, ChangePasswordRequestType>({
        mutationFn: changePasswordService,
        onSuccess
    });
}