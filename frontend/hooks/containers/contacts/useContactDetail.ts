import { useParams } from 'next/navigation';

import { useContactDetailApi } from '@/hooks/http-api/contacts/useContactDetailApi';
import { useRecordVisit } from '@/hooks/components/common/useRecordVisit';

export const useContactDetail = () => {
    const params: any = useParams();
    useRecordVisit('contact', params.id);

    const { data, isLoading } = useContactDetailApi({ id: params.id });

    return { data, isLoading };
}
