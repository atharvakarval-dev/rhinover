import { useQuery } from "@tanstack/react-query";

import { getFileSignedUrl } from "@/services/file/file-service";
import { FileSignedUrlResponseType } from "@/services/file/ifile-service";

export const useGetFileSignedUrlApi = (id: number | undefined) => {
  return useQuery<FileSignedUrlResponseType, Error>({
    queryKey: ['file-signed-url', id],
    queryFn: () => {
      if (id === undefined) {throw new Error('A file id is required to request a signed URL.');}
      return getFileSignedUrl(id);
    },
    enabled: !!id,
  });
}
