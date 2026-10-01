import { useMutation } from "@tanstack/react-query";

import { forgotPasswordService } from "@/services/auth-service/auth-service";
import {
  ForgotPasswordRequestType,
  ForgotPasswordResponseType,
} from "@/services/auth-service/iauth-service";

export const useForgotPasswordApi = (
  onSuccess: (response: ForgotPasswordResponseType) => void,
) => {
  return useMutation<
    ForgotPasswordResponseType,
    Error,
    ForgotPasswordRequestType
  >({
    mutationFn: forgotPasswordService,
    onSuccess,
  });
};
