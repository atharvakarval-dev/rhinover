import { useParams } from "next/navigation";

import { DEAL_PRIORITIES } from "@/constants/deals";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";

export const useDealPriorityUpdate = () => {
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const { data: dealDetail } = useFetchDealDetailApi(id);
  const { mutate: handleDealUpdate } = useDealUpdateApi();

  const handleUpdate = (priority: DEAL_PRIORITIES) => {
    const dealPriority = dealDetail?.priority === priority ? null : priority;
    handleDealUpdate({ priority: dealPriority, id });
  };

  return { handleUpdate, dealDetail };
};
