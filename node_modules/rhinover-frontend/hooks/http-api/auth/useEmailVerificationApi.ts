import { verifyEmailService } from "@/services/auth-service/auth-service";
import { VerifyEmailRequestType, VerifyEmailResponseType } from "@/services/auth-service/iauth-service";
import { useMutation } from "@tanstack/react-query";

export const useEmailVerificationApi = (onSuccess: (response: VerifyEmailResponseType) => void) => {
    return useMutation<VerifyEmailResponseType, Error, VerifyEmailRequestType>({
        mutationFn: verifyEmailService,
        onSuccess,
    });
}