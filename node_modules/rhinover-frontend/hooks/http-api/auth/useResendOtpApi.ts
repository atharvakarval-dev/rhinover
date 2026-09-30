import { resendEmailVerificationOtpService } from "@/services/auth-service/auth-service";
import { ResendEmailVerificationOtpRequestType, ResendEmailVerificationOtpResponseType } from "@/services/auth-service/iauth-service";
import { toastMessage } from "@/utils/toast-message";
import { useMutation } from "@tanstack/react-query";

export const useResendEmailVerificationOtpApi = (onSuccess: () => void ) => {
    return useMutation<ResendEmailVerificationOtpResponseType, Error, ResendEmailVerificationOtpRequestType>({
        mutationFn: resendEmailVerificationOtpService,
        onSuccess,
        onError: (error) => {
            toastMessage.error(error.message);
        }
    });
}