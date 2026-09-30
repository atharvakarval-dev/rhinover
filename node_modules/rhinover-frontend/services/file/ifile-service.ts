import { Response } from '@/config/http-api/http-api.d';
import { FileTrackableType } from '@/constants/file';

export interface UploadedFile {
  uuidName: string;
  originalName: string;
  size: number;
  contentType: string;
}
export interface GetFileUploadURLRequestType {
  file: File;
}

export type GetFileUploadURLResponseType = Response<{
  uploadUrl: string;
  uuidName: string;
}>;

export interface FileUploadRequestType {
  uploadUrl: string;
  uuidName: string;
  file: File;
}

export type FileUploadResponseType = Response<{
  uploadUrl: string;
  uuidName: string;
}>;

export type FileSignedUrlResponseType = Response<{
  signedUrl: string;
}>

export type RemoveUploadedFileRequestType = {
  id: number
}

export type RemoveUploadedFileResponseType = Response<{}>

export type AssignUploadedFileRequestType = {
  trackableId: number;
  trackableType: FileTrackableType;
  file: UploadedFile;
}

export type AssignUploadedFileResponseType = Response<{}>
