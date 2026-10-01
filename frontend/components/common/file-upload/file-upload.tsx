import React from 'react';

import { UploadIcon } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { useFileUpload } from '@/hooks/components/common/useFileUpload';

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
    handleFileSelect, handleFileInputClick, fileInputRef, isUploading
  } = useFileUpload({ onChange });

  return (
    <div className="flex items-center cursor-pointer" onClick={handleFileInputClick}>
      {isUploading ? <Spinner className='mr-2' /> : <Icon color="primary" icon={UploadIcon} className="mr-2" />}
      <Text color="primary">Attach File</Text>
      <input
        ref={fileInputRef}
        id="fileInput"
        type="file"
        className="hidden"
        multiple
        onChange={(e) => {
          handleFileSelect(Array.from(e.target.files ?? []))
        }}
      />
    </div>
  )
}
