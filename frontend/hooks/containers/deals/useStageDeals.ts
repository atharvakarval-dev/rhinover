import { useEffect, useState } from "react";

import { StageDealsProps } from "@/containers/deals/kanban-board/stage-deals";
import { useStageDealsApi } from "@/hooks/http-api/deals/useStageDealsApi";

export const useStageDeals = (props: StageDealsProps) => {
    const [filters, setFilters] = useState({ take: 1000, skip: 0, filter: { stageId: props.stage.id } });
    const { data, isLoading, refetch } = useStageDealsApi(filters);

    useEffect(() => {
        if(data) {
            props.setKanbanStageDeals(props.stage.id, data);
        }
    }, [data])

    const handleLoadMore = () => {
        setFilters({ ...filters, take: filters.take + 5 });
    }

    useEffect(() => {
        refetch();
    }, [filters]);

    return { data, isLoading, handleLoadMore, filters };
}