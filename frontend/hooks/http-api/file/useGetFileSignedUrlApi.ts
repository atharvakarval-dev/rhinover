import { useQuery } from "@tanstack/react-query";

import { getFileSignedUrl } from "@/services/file/file-service";
import { FileSignedUrlResponseType } from "@/services/file/ifile-service";

export const useGetFileSignedUrlApi = (id: number) => {
  return useQuery<FileSignedUrlResponseType, Error>({
    queryKey: ['file-signed-url', id],
    queryFn: () => getFileSignedUrl(id),
    enabled: !!id,
  });
}