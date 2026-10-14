import { useEffect, useState } from "react";

import { StageDealsProps } from "@/containers/deals/kanban-board/stage-deals";
import { useStageDealsApi } from "@/hooks/http-api/deals/useStageDealsApi";

export const useStageDeals = (props: StageDealsProps) => {
  const [filters, setFilters] = useState({
    take: 1000,
    skip: 0,
    filter: { stageId: props.stage.id },
  });
  const { data, isLoading, refetch } = useStageDealsApi(filters);

  // Sync fresh or newly arrived data into parent state
  useEffect(() => {
    if (data) {
      props.setKanbanStageDeals(props.stage.id, data);
    }
  }, [data, props.stage.id, props.setKanbanStageDeals]);

  // If stage has no deals in local state but cache already has deals, ensure sync
  useEffect(() => {
    if (
      data &&
      (!props.stage?.deals || props.stage.deals.length === 0) &&
      data.deals?.length > 0
    ) {
      props.setKanbanStageDeals(props.stage.id, data);
    }
  }, [props.stage?.deals?.length, data, props.stage.id, props.setKanbanStageDeals]);

  const handleLoadMore = () => {
    setFilters((prev) => ({ ...prev, take: prev.take + 5 }));
  };

  return { data, isLoading, handleLoadMore, filters, refetch };
};
