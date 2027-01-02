import React, { useEffect, useState } from 'react';

import { X, CircleCheck } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import { Text } from '@/components/common/text';
import { Spinner } from '@/components/ui/spinner';
import { useFileUploadApi } from '@/hooks/http-api/file/useFileUpload';
import { FileUploadRequestType } from '@/services/file/ifile-service';

import { UploadedFile } from './file-upload';

interface UploadProps {
  uploadFile: FileUploadRequestType,
  onClick: () => void;
  value: UploadedFile[];
  onChange: (value: UploadedFile[]) => void;
}

export const Upload = (
  { uploadFile, onClick, value = [], onChange }: UploadProps
) => {

  const [progress, setProgress] = useState(0);
  const uploadStartedRef = React.useRef(false);

  const { mutate: handleFileUpload, isError, isSuccess, isPending } =
  useFileUploadApi((response: FileUploadRequestType) => {
    onChange([
      ...value,
      {
        uuidName: response.uuidName,
        originalName: response.file.name,
        size: response.file.size,
        contentType: response.file.type,
      }
    ])
  }, (percent: number) => {
    setProgress(percent);
  });

  useEffect(() => {
    const isFileUploaded = value.find((file) => file.uuidName === uploadFile.uuidName);
    if(!isFileUploaded && !uploadStartedRef.current) {
      uploadStartedRef.current = true;
      handleFileUpload(uploadFile)
    }
  }, [handleFileUpload, uploadFile, value]);

  return (
    <div className="flex items-center p-1 border-1 rounded mr-2 mt-2">
      {isSuccess && <Icon color="primary" icon={CircleCheck} className='mr-2' />}
      {isPending && <Spinner className='mr-2' />}
      <Text variant="caption">
        {uploadFile.file.name} ({(uploadFile.file.size / 1024 / 1024).toFixed(2)} MB)
      </Text>
      {isPending && (
        <Text variant="caption" className='ml-2'>
          {progress}%
        </Text>
      )}
      {isError && (
        <button type="button" className="ml-2 text-red-700 underline" onClick={() => {
          setProgress(0);
          handleFileUpload(uploadFile);
        }}>Upload failed - retry</button>
      )}
      <Icon icon={X} className='ml-2 cursor-pointer' size="xs" onClick={onClick} />
    </div>
  )
}
