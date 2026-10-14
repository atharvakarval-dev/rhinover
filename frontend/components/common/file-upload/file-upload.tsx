import React from "react";
import { UploadCloud, Loader2 } from "lucide-react";
import { useFileUpload } from "@/hooks/components/common/useFileUpload";

export interface UploadedFile {
  uuidName: string;
  originalName: string;
  size: number;
  contentType: string;
}

export interface FileUploadProps {
  onChange: (value: UploadedFile[]) => void;
}

export const FileUpload = ({ onChange }: FileUploadProps) => {
  const {
    handleFileSelect,
    handleFileInputClick,
    fileInputRef,
    isUploading,
  } = useFileUpload({ onChange });

  return (
    <div
      className="inline-flex items-center gap-1.5 text-xs font-medium text-spruce-800 hover:text-spruce-950 transition-colors cursor-pointer select-none group"
      onClick={handleFileInputClick}
    >
      {isUploading ? (
        <Loader2 className="size-3.5 animate-spin text-spruce-700" />
      ) : (
        <UploadCloud className="size-3.5 text-spruce-700 group-hover:text-spruce-900 transition-colors" />
      )}
      <span>{isUploading ? "Uploading..." : "Attach File"}</span>
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        multiple
        onChange={(e) => {
          handleFileSelect(Array.from(e.target.files ?? []));
          e.target.value = "";
        }}
      />
    </div>
  );
};

export default FileUpload;
