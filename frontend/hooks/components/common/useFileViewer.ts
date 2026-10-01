import { useEffect, useRef, useState } from "react";

import { useGetFileSignedUrlApi } from "@/hooks/http-api/file/useGetFileSignedUrlApi";

export const useFileViewer = () => {
  const [fileId, setFileId] = useState<number | undefined>(undefined)
  const openedUrl = useRef<string | null>(null);
  const { data } = useGetFileSignedUrlApi(fileId);
  useEffect(() => {
    if(data?.signedUrl && openedUrl.current !== data.signedUrl) {
      window.open(data.signedUrl, "_blank");
      openedUrl.current = data.signedUrl;
    }
  }, [data])

  return { setFileId };
}
