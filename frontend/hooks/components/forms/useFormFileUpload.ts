import { useRef, useState } from "react";

import { useGetFileUploadUrlApi } from "@/hooks/http-api/file/useGetFileUploadUrlApi";
import { GetFileUploadURLResponseType } from "@/services/file/ifile-service";

export const useFormFileUpload = () => {
  const fileInputRef = useRef(null);
  const [files, setFiles] = useState([]);

  const { mutate: getFileUploadUrl } = useGetFileUploadUrlApi((
    response: GetFileUploadURLResponseType, variables
  ) => {
    setFiles((prev) => {
      return [...prev, { file: variables.file, ...response }]
    });
  });

  const handleFileSelect = (files = []) => {
    files.forEach((fileObj: File) => getFileUploadUrl({ file: fileObj }));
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