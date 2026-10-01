import { useParams } from 'next/navigation';

import { useCompanyDetailApi } from '@/hooks/http-api/companies/useCompanyDetailApi';

export const useCompanyDetail = () => {
    const params: any = useParams();

    const { data, isLoading } = useCompanyDetailApi({ id: params.id });

    return { data, isLoading };
}
