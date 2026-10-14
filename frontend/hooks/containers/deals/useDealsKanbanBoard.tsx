import { useCallback, useEffect, useRef, useState } from "react";

import { DropResult } from "@hello-pangea/dnd";

import { DealsKanbanBoardProps } from "@/containers/deals/kanban-board/kanban-board";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { StageDealsResponseType } from "@/services/deals/ideals-service";

export const useDealsKanbanBoard = (props: DealsKanbanBoardProps) => {
  const [kanbanStageDeals, setStageDeals] = useState(props.pipeline.stages);
  const [pendingLostMove, setPendingLostMove] = useState<{
    dealId: number;
    toStageId: number;
    fromStageId: number;
    dealName?: string;
  } | null>(null);

  const { mutate: handleDealUpdate, isPending: isUpdatingDeal } = useDealUpdateApi({
    enableStageDealsReload: true,
  });

  const prevPipelineValueRef = useRef(props.pipeline.value);

  // Only reset stage deals if pipeline ACTUALLY changed to a different pipeline
  useEffect(() => {
    if (prevPipelineValueRef.current !== props.pipeline.value) {
      prevPipelineValueRef.current = props.pipeline.value;
      setStageDeals(props.pipeline.stages);
    }
  }, [props.pipeline.value, props.pipeline.stages]);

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

    const targetStage = props.pipeline.stages.find((s) => s.id === toStageId);
    const isLostStage = targetStage?.name?.toLowerCase().includes("lost") || false;

    // Find deal name
    let foundDeal: any = null;
    kanbanStageDeals.forEach((stage) => {
      if (stage.id === fromStageId) {
        foundDeal = stage.deals?.find((dl) => dl.id === dealId);
      }
    });

    if (isLostStage) {
      // Intercept and prompt for lost reason
      setPendingLostMove({
        dealId,
        toStageId,
        fromStageId,
        dealName: foundDeal?.name,
      });
      return;
    }

    // Normal stage transition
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
      stageId: toStageId,
      fromStageId,
    });
  };

  const handleConfirmLost = ({
    closedLostReason,
    closedLostNotes,
  }: {
    closedLostReason: string;
    closedLostNotes?: string;
  }) => {
    if (!pendingLostMove) return;
    const { dealId, toStageId, fromStageId } = pendingLostMove;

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
          newStage.deals = [dealObj, ...stage.deals];
        }
        if (stage.id === fromStageId) {
          newStage.deals = stage.deals.filter((dl) => dl.id !== dealId);
        }
        return newStage;
      });
    });

    handleDealUpdate({
      id: dealId,
      stageId: toStageId,
      fromStageId,
      closedLostReason,
      closedLostNotes,
    });

    setPendingLostMove(null);
  };

  const handleCancelLost = () => {
    setPendingLostMove(null);
  };

  const setKanbanStageDeals = useCallback(
    (stageId: number, data: StageDealsResponseType) => {
      setStageDeals((prevStages) => {
        return prevStages.map((stage) => {
          if (stage.id === stageId) {
            return { ...stage, deals: [...data.deals] };
          }
          return stage;
        });
      });
    },
    [],
  );

  return {
    handleDragEnd,
    kanbanStageDeals,
    setKanbanStageDeals,
    pendingLostMove,
    handleConfirmLost,
    handleCancelLost,
    isUpdatingDeal,
  };
};
