import { useMutation } from "@tanstack/react-query";

import { loginService } from "@/services/auth-service/auth-service";
import { LoginRequestType, LoginResponseType } from "@/services/auth-service/iauth-service";

export const useLoginApi = (
  onSuccess: (response: LoginResponseType) => void,
  onError?: (error: Error) => void,
) => {
  return useMutation<LoginResponseType, Error, LoginRequestType>({
    mutationFn: loginService,
    onSuccess,
    onError,
  });
};