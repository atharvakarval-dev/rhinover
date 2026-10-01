import { useRef, useState } from "react";

import { FileUploadProps } from "@/components/common/form/input-fields/form-file-upload";
import { useGetFileUploadUrlApi } from "@/hooks/http-api/file/useGetFileUploadUrlApi";
import { FileUploadRequestType } from "@/services/file/ifile-service";

export const useFormFileUpload = (_props: FileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<FileUploadRequestType[]>([]);

  const { mutate: getFileUploadUrl } = useGetFileUploadUrlApi((
    response, variables
  ) => {
    setFiles((prev) => {
      return [...prev, { file: variables.file, ...response }]
    });
  });

  const handleFileSelect = (files: File[] = []) => {
    files.forEach((fileObj) => getFileUploadUrl({ file: fileObj }));
  }

  const handleFileInputClick = () => {
    fileInputRef.current?.click();
  }

  const handleFileRemove = (uuidName: string) => {
    const selectedFiles = files.filter((fileObject) => fileObject.uuidName !== uuidName);
    setFiles(selectedFiles)
  }

  return {
    handleFileSelect,
    handleFileInputClick,
    files,
    fileInputRef,
    handleFileRemove,
  }
}
