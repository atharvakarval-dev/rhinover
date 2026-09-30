import { useMutation } from "@tanstack/react-query";

import { assignUploadedFile } from "@/services/file/file-service";
import { AssignUploadedFileRequestType, AssignUploadedFileResponseType } from "@/services/file/ifile-service";

export const useAssignUploadedFileApi = (
  onSuccess: ( params: AssignUploadedFileRequestType) => void
) => {
  return useMutation<AssignUploadedFileResponseType, Error, AssignUploadedFileRequestType>({
    mutationFn: assignUploadedFile,
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}