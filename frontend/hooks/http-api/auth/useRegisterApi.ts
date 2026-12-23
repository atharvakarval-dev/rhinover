import { useMutation } from "@tanstack/react-query";

import { registerService } from "@/services/auth-service/auth-service";
import { RegisterRequestType, RegisterResponseType } from "@/services/auth-service/iauth-service";
import { toastMessage } from "@/utils/toast-message";

export const useRegisterApi = (onSuccess: (response: RegisterResponseType) => void) => {
  return useMutation<RegisterResponseType, Error, RegisterRequestType>({
    mutationFn: registerService,
    onSuccess,
    onError: (error) => {
      toastMessage.error(error.message);
    },
  });
};
