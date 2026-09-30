import { useMutation } from "@tanstack/react-query";

import { uploadFileService } from "@/services/file/file-service";
import { FileUploadRequestType, FileUploadResponseType } from "@/services/file/ifile-service";

export const useFileUploadApi = (
  onSuccess: (variables: FileUploadRequestType) => void,
  onUploadProgress: (percent: number, uuidName: string) => void
) => {
  return useMutation<FileUploadResponseType, Error, FileUploadRequestType>({
    mutationFn: (params) => uploadFileService(params, onUploadProgress),
    onSuccess: (_response, variables) => {
      onSuccess(variables);
    },
  });
}