import { apiPlain } from '@/config/http-api/http-api';
import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import {
  AssignUploadedFileRequestType,
  AssignUploadedFileResponseType,
  FileSignedUrlResponseType,
  FileUploadRequestType,
  FileUploadResponseType,
  GetFileUploadURLRequestType,
  GetFileUploadURLResponseType,
  RemoveUploadedFileResponseType
} from './ifile-service';

export const getFileUploadUrlService = (
  { file }: GetFileUploadURLRequestType
): Promise<GetFileUploadURLResponseType> =>
  handleRequest('post', `${apiEndpoints.files}/upload-url`, { originalName: file.name });

export const uploadFileService = async (
  { uploadUrl, file, uuidName }: FileUploadRequestType,
  onUploadProgress: (percent: number, uuidName: string) => void
): Promise<FileUploadResponseType> => apiPlain.put(uploadUrl, file, {
  headers: {
    'Content-Type': file.type
  },
  onUploadProgress: (e) => {
    const percent = e.total ? Math.round((e.loaded * 100) / e.total) : 0;
    onUploadProgress(percent, uuidName);
  },
})

export const getFileSignedUrl = (id: number): Promise<FileSignedUrlResponseType> =>
  handleRequest('get', `${apiEndpoints.files}/${id}/signed-url`);

export const removeUploadedFile = (id: number): Promise<RemoveUploadedFileResponseType> =>
  handleRequest('delete', `${apiEndpoints.files}/${id}`);

export const assignUploadedFile = (
  payload: AssignUploadedFileRequestType
): Promise<AssignUploadedFileResponseType> =>
  handleRequest('post', apiEndpoints.files, payload);
