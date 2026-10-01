import { useParams, useSearchParams } from 'next/navigation'

import { DEAL_DETAIL_TABS } from "@/constants/deals";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { useRecordVisit } from '@/hooks/components/common/useRecordVisit';

export const useDealDetail = () => {
    const params: any = useParams();
    useRecordVisit('deal', params.id);
    const searchParams = useSearchParams();
    const activeTabId = searchParams.get('tab') || DEAL_DETAIL_TABS.NOTES;

    const { data, isLoading } = useFetchDealDetailApi(params.id);

    return { activeTabId, data, isLoading };
}
