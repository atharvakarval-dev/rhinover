import { useParams, useSearchParams } from 'next/navigation'

import { DEAL_DETAIL_TABS } from "@/constants/deals";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";

export const useDealDetail = () => {
    const params: any = useParams();
    const searchParams = useSearchParams();
    const activeTabId = searchParams.get('tab') || DEAL_DETAIL_TABS.NOTES;

    const { data, isLoading } = useFetchDealDetailApi(params.id);

    return { activeTabId, data, isLoading };
}