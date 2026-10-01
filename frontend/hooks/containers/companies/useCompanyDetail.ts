import { useParams } from 'next/navigation';

import { useCompanyDetailApi } from '@/hooks/http-api/companies/useCompanyDetailApi';
import { useRecordVisit } from '@/hooks/components/common/useRecordVisit';

export const useCompanyDetail = () => {
    const params: any = useParams();
    useRecordVisit('company', params.id);

    const { data, isLoading } = useCompanyDetailApi({ id: params.id });

    return { data, isLoading };
}
