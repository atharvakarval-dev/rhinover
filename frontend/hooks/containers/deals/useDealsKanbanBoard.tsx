import { useEffect, useState } from "react";

import { DropResult } from "@hello-pangea/dnd";

import { DealsKanbanBoardProps } from "@/containers/deals/kanban-board/kanban-board";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { StageDealsResponseType } from "@/services/deals/ideals-service";

export const useDealsKanbanBoard = (props: DealsKanbanBoardProps) => {
  const [kanbanStageDeals, setStageDeals] = useState(props.pipeline.stages);

  const { mutate: handleDealUpdate } = useDealUpdateApi({
    enableStageDealsReload: true,
  });

  useEffect(() => {
    if (props.pipeline.stages) {
      const timer = window.setTimeout(
        () => setStageDeals(props.pipeline.stages),
        0,
      );
      return () => window.clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.pipeline.value]);

  const handleDragEnd = (result: DropResult) => {
    if (
      !result.destination ||
      result.destination.droppableId === result.source.droppableId
    ) {
      return;
    }
    const dealId = parseInt(result.draggableId);
    const toStageId = parseInt(result.destination.droppableId);
    const fromStageId = parseInt(result.source.droppableId);

    setStageDeals((prevStages) => {
      let dealObj: any = null;
      prevStages.forEach((stage) => {
        if (stage.id === fromStageId) {
          dealObj = stage.deals.find((dl) => dl.id === dealId);
        }
      });

      return prevStages.map((stage) => {
        const newStage = { ...stage };
        if (stage.id === toStageId) {
          const destIndex = result.destination?.index;
          newStage.deals = [
            ...stage.deals.slice(0, destIndex),
            dealObj,
            ...stage.deals.slice(destIndex, stage.deals.length),
          ];
        }
        if (stage.id === fromStageId) {
          newStage.deals = stage.deals.filter((dl) => dl.id !== dealId);
        }
        return newStage;
      });
    });

    handleDealUpdate({
      id: dealId,
      stageId: parseInt(result.destination.droppableId),
      fromStageId: parseInt(result.source.droppableId),
    });
  };

  const setKanbanStageDeals = (
    stageId: number,
    data: StageDealsResponseType,
  ) => {
    setStageDeals((prevStages) => {
      return prevStages.map((stage) => {
        if (stage.id === stageId) {
          return { ...stage, deals: [...data.deals] };
        }
        return stage;
      });
    });
  };

  return { handleDragEnd, kanbanStageDeals, setKanbanStageDeals };
};
