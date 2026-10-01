import { useParams } from 'next/navigation';

import { useContactDetailApi } from '@/hooks/http-api/contacts/useContactDetailApi';

export const useContactDetail = () => {
    const params: any = useParams();

    const { data, isLoading } = useContactDetailApi({ id: params.id });

    return { data, isLoading };
}
