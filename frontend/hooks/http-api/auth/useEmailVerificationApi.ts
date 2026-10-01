import { useMutation } from "@tanstack/react-query";

import { verifyEmailService } from "@/services/auth-service/auth-service";
import { VerifyEmailRequestType, VerifyEmailResponseType } from "@/services/auth-service/iauth-service";

export const useEmailVerificationApi = (onSuccess: (response: VerifyEmailResponseType) => void) => {
    return useMutation<VerifyEmailResponseType, Error, VerifyEmailRequestType>({
        mutationFn: verifyEmailService,
        onSuccess,
    });
}