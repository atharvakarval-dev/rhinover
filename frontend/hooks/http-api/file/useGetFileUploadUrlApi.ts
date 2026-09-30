import { useMutation } from "@tanstack/react-query";

import { getFileUploadUrlService } from "@/services/file/file-service";
import { GetFileUploadURLRequestType, GetFileUploadURLResponseType } from "@/services/file/ifile-service";

export const useGetFileUploadUrlApi = (
  onSuccess: (
    response: GetFileUploadURLResponseType, variables: GetFileUploadURLRequestType
  ) => void
) => {
  return useMutation<GetFileUploadURLResponseType, Error, GetFileUploadURLRequestType>({
    mutationFn: getFileUploadUrlService,
    onSuccess: (response, variables) => {
      onSuccess(response, variables);
    },
  });
}