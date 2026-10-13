import { useEffect } from 'react';

import { api } from '@/config/http-api/http-api';

export const useRecordVisit = (
  objectType: 'contact' | 'company' | 'deal' | 'lead' | 'callLog',
  recordId: string | number | undefined,
) => {
  useEffect(() => {
    if (!recordId || !Number.isFinite(Number(recordId))) return;
    api.post(`/search/recent/${objectType}/${Number(recordId)}`).catch(() => undefined);
  }, [objectType, recordId]);
};
