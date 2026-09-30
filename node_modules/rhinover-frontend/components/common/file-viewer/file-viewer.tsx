import React from "react";

import { X, File } from "lucide-react";

import { Icon } from "@/components/common/icon";
import { Text } from '@/components/common/text';
import { useFileViewer } from "@/hooks/components/common/useFileViewer";
import { cn } from "@/lib/utils";

interface FileViewerProps {
  file: {
    id: number;
    originalName: string;
  },
  className?: string;
  onRemove: () => void;
}

export const FileViewer = ({ file, className, onRemove }: FileViewerProps) => {
  const { setFileId } = useFileViewer()
  return (
    <div
      key={file.id}
      className={cn('flex items-center p-1 border-1 rounded mb-2', className)}
    >
      <Icon color="primary" icon={File} className='mr-2' />
      <Text onClick={() => setFileId(file.id)} className="cursor-pointer" variant="caption">{file.originalName}</Text>
      <Icon icon={X} onClick={onRemove} className='ml-2 cursor-pointer hover:text-primary' size="xs" />
    </div>
  )
}