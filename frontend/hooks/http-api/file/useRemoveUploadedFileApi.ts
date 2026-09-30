import { useMutation } from "@tanstack/react-query";

import { removeUploadedFile } from "@/services/file/file-service";
import { RemoveUploadedFileRequestType, RemoveUploadedFileResponseType } from "@/services/file/ifile-service";

export const useRemoveUploadedFileApi = (
  onSuccess: (variables: RemoveUploadedFileRequestType) => void,
) => {
  return useMutation<RemoveUploadedFileResponseType, Error, RemoveUploadedFileRequestType>({
    mutationFn: (params) => removeUploadedFile(params.id),
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}
