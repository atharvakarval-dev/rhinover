import React from 'react';

import { UploadIcon } from 'lucide-react';
import { FieldValues } from 'react-hook-form';

import { Upload } from '@/components/common/file-upload/upload';
import { FormControl, FormField, FormItem, FormMessage } from '@/components/common/form';
import { Icon } from '@/components/common/icon';
import { Text } from '@/components/common/text';
import { useFormFileUpload } from '@/hooks/components/forms/useFormFileUpload';
import { FileUploadRequestType } from '@/services/file/ifile-service';

export interface UploadedFile {
  uuidName: string;
  originalName: string;
  size: number;
  contentType: string;
}

export interface FileUploadProps {
  form: FieldValues;
  name?: string;
  defaultFiles?: UploadedFile[];
}

export const FormFileUpload = ({ name = "uploadedFiles", form, defaultFiles }: FileUploadProps) => {
  const {
    handleFileSelect, handleFileInputClick, files, fileInputRef, handleFileRemove
  } = useFormFileUpload({ name, form, defaultFiles });

  return (
    <FormField
      control={form.control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <div className="flex items-center cursor-pointer" onClick={handleFileInputClick}>
            <Icon icon={UploadIcon} className="mr-2" />
            <Text>Attach file</Text>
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
          <FormMessage className="text-xs text-destructive" />
          <>
            <FormControl>
              <div className="flex mt-1 flex-wrap">
                {files.map(( fileObject: FileUploadRequestType) =>{
                  return (
                    <Upload
                      key={fileObject.uuidName}
                      uploadFile={fileObject}
                      onClick={() => handleFileRemove(fileObject.uuidName)}
                      value={field.value || []}
                      onChange={field.onChange}
                    />
                  )}
                )}
              </div>
            </FormControl>
          </>
        </FormItem>
      )}
    />
  )
}
