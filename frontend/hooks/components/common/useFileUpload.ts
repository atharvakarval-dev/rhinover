import { useRef, useState } from "react";

import { FileUploadProps } from "@/components/common/file-upload/file-upload";
import { useFileUploadApi } from "@/hooks/http-api/file/useFileUpload";
import { useGetFileUploadUrlApi } from "@/hooks/http-api/file/useGetFileUploadUrlApi";

export const useFileUpload = (props: FileUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setUploading] = useState(false);

  const { mutateAsync: getFileUploadUrl } = useGetFileUploadUrlApi(() => {});

  const { mutateAsync: handleFileUpload } = useFileUploadApi(() => {}, () => {});

  const handleFileSelect = async (files: File[] = []) => {
    try {
      setUploading(true);
     const urlPromise = files.map(async(fileObj: File) => {
        const response = await getFileUploadUrl({ file: fileObj });
        return { ...response, file: fileObj };
      });
      const response = await Promise.all(urlPromise);

      const uploadPromise = response.map((fileObj) => {
        return handleFileUpload(fileObj)
      })
      await Promise.all(uploadPromise);
      const uploadedFile = response.map((fileObj) => ({
        uuidName: fileObj.uuidName,
        originalName: fileObj.file.name,
        size: fileObj.file.size,
        contentType: fileObj.file.type,
      }))

      setUploading(false);
      props.onChange(uploadedFile);
    } catch (error) {
      setUploading(false);
    }
  }

  const handleFileInputClick = () => {
    fileInputRef.current?.click();
  }

  return {
    handleFileSelect,
    handleFileInputClick,
    fileInputRef,
    isUploading,
  }
}
