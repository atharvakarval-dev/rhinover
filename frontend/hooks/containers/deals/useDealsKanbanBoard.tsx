import { useState } from "react";
import { DropResult } from "@hello-pangea/dnd";
import { useQueryClient } from "@tanstack/react-query";

import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { StageDealsResponseType } from "@/services/deals/ideals-service";

export const useDealsKanbanBoard = () => {
  const queryClient = useQueryClient();
  const [pendingLostMove, setPendingLostMove] = useState<{
    dealId: number;
    toStageId: number;
    fromStageId: number;
    dealName?: string;
  } | null>(null);
  const { mutate: handleDealUpdate, isPending: isUpdatingDeal } = useDealUpdateApi({
    enableStageDealsReload: true,
  });

  const handleDragEnd = (result: DropResult, stageName?: string) => {
    if (isUpdatingDeal || !result.destination ||
      result.destination.droppableId === result.source.droppableId) return;

    const dealId = Number(result.draggableId);
    const toStageId = Number(result.destination.droppableId);
    const fromStageId = Number(result.source.droppableId);
    if (![dealId, toStageId, fromStageId].every(Number.isFinite)) return;

    if (stageName?.toLowerCase().includes("lost")) {
      const pages = queryClient.getQueriesData<StageDealsResponseType>({
        queryKey: ["kanban-stage-deals", fromStageId],
      });
      const deal = pages.flatMap(([, page]) => page?.deals ?? []).find((item) => item.id === dealId);
      setPendingLostMove({ dealId, toStageId, fromStageId, dealName: deal?.name });
      return;
    }
    handleDealUpdate({ id: dealId, stageId: toStageId, fromStageId });
  };

  const handleConfirmLost = (values: { closedLostReason: string; closedLostNotes?: string }) => {
    if (!pendingLostMove) return;
    const { dealId, toStageId, fromStageId } = pendingLostMove;
    handleDealUpdate({
      id: dealId, stageId: toStageId, fromStageId, ...values,
    }, { onSuccess: () => setPendingLostMove(null) });
  };

  return {
    handleDragEnd,
    pendingLostMove,
    handleConfirmLost,
    handleCancelLost: () => setPendingLostMove(null),
    isUpdatingDeal,
  };
};
