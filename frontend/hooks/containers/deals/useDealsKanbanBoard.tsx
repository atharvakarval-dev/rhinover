import { useEffect, useState } from "react";

import { DropResult } from '@hello-pangea/dnd';

import { DealsKanbanBoardProps } from "@/containers/deals/kanban-board/kanban-board";
import { useDealUpdateApi } from '@/hooks/http-api/deals/useDealUpdateApi';
import { StageDealsResponseType } from "@/services/deals/ideals-service";

export const useDealsKanbanBoard = (props: DealsKanbanBoardProps) => {
  const [kanbanStageDeals, setStageDeals] = useState(props.pipeline.stages);

  const { mutate: handleDealUpdate } = useDealUpdateApi({ enableStageDealsReload: true });

  useEffect(() => {
    if(props.pipeline.stages) {
      setStageDeals((prev) => {
        let stageDiff = false;
        if(prev.length !== props.pipeline.stages.length) {stageDiff = true;}
        if(!stageDiff) {
          props.pipeline.stages.forEach((nstage) => {
            const pstage = prev.some((stage) => stage.id === nstage.id)
            if(!pstage) {stageDiff = true;}
          })
        }
        return stageDiff ? props.pipeline.stages : prev;
      });
    }
  }, [props.pipeline.stages]);

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination || (result.destination.droppableId === result.source.droppableId)) {return;}
    const dealId = parseInt(result.draggableId);
    const toStageId = parseInt(result.destination.droppableId);
    const fromStageId = parseInt(result.source.droppableId);

    let dealObj: any = null;
    kanbanStageDeals.forEach((stage) => {
      if(stage.id === fromStageId) {dealObj = stage.deals.find((dl) => dl.id === dealId);}
    })

    const stages = kanbanStageDeals.map((stage) => {
      const newStage = { ...stage };
      if(stage.id === toStageId) {
        const destIndex = result.destination?.index;
        newStage.deals = [...stage.deals.slice(0, destIndex), dealObj, ...stage.deals.slice(destIndex, stage.deals.length)]
      };
      if(stage.id === fromStageId) {newStage.deals = stage.deals.filter((dl) => dl.id !== dealId);}
      return newStage;
    })
    setStageDeals(stages);

    handleDealUpdate({
      id: dealId,
      stageId: parseInt(result.destination.droppableId),
      fromStageId: parseInt(result.source.droppableId)
    });
  }

  const setKanbanStageDeals = (stageId: number, data: StageDealsResponseType) => {
    const stages = kanbanStageDeals.map((stage) => {
      if(stage.id === stageId) {
        stage.deals = [...data.deals];
      }
      return {...stage};
    });
    setStageDeals(stages);
  }

  return { handleDragEnd, kanbanStageDeals, setKanbanStageDeals };
}