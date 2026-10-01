import { useMutation } from "@tanstack/react-query";

import { resendOtpService } from "@/services/auth-service/auth-service";
import { ResendOtpRequestType, ResendOtpResponseType } from "@/services/auth-service/iauth-service";
import { toastMessage } from "@/utils/toast-message";

export const useResendOtpGenericApi = (onSuccess: () => void ) => {
    return useMutation<ResendOtpResponseType, Error, ResendOtpRequestType>({
        mutationFn: resendOtpService,
        onSuccess,
        onError: (error) => {
            toastMessage.error(error.message);
        }
    });
}