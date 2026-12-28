import { useState } from "react";
import { useStageDealsApi } from "@/hooks/http-api/deals/useStageDealsApi";

export const useStageDeals = (stageId: number, search?: string, updating = false) => {
  const [take, setTake] = useState(50);
  const query = useStageDealsApi({
    take,
    skip: 0,
    filter: { stageId, query: search || undefined },
  }, !updating);
  return {
    ...query,
    loadMore: () => setTake((count) => Math.min(count + 50, 10000)),
  };
};
