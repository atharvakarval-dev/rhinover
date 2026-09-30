import { useEffect, useState } from "react";

import { useGetFileSignedUrlApi } from "@/hooks/http-api/file/useGetFileSignedUrlApi";

export const useFileViewer = () => {
  const [fileId, setFileId] = useState<number | undefined>(undefined)
  const { data } = useGetFileSignedUrlApi(fileId);
  useEffect(() => {
    if(data && data.signedUrl) {
      window.open(data.signedUrl, "_blank");
      setFileId(undefined);
    }
  }, [data])

  return { setFileId };
}