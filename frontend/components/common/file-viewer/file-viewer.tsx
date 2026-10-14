import React from "react";
import { X, FileText, Download } from "lucide-react";
import { useFileViewer } from "@/hooks/components/common/useFileViewer";
import { cn } from "@/lib/utils";

interface FileViewerProps {
  file: {
    id: number;
    originalName: string;
  };
  className?: string;
  onRemove?: () => void;
}

export const FileViewer = ({ file, className, onRemove }: FileViewerProps) => {
  const { setFileId } = useFileViewer();

  return (
    <div
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] border border-charcoal-200 bg-charcoal-50/70 hover:bg-charcoal-100/70 text-xs text-spruce-950 font-medium transition-colors shadow-2xs group my-1",
        className
      )}
    >
      <FileText className="size-3.5 text-spruce-700 shrink-0" />
      <span
        onClick={() => setFileId(file.id)}
        className="cursor-pointer truncate max-w-[180px] hover:text-spruce-800 hover:underline"
        title={file.originalName}
      >
        {file.originalName}
      </span>
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          className="p-0.5 rounded text-charcoal-400 hover:text-red-600 hover:bg-red-50 transition-colors ml-1 cursor-pointer"
          aria-label="Remove attachment"
        >
          <X className="size-3 stroke-[2.2]" />
        </button>
      )}
    </div>
  );
};

export default FileViewer;