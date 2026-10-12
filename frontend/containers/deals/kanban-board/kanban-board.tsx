"use client";
import React, { FC } from "react";

import { DragDropContext } from "@hello-pangea/dnd";

import { useDealsKanbanBoard } from "@/hooks/containers/deals/useDealsKanbanBoard";
import { StagesType } from "@/services/deals/ideals-service";

import StageDeals from "./stage-deals";
import { ClosedLostModal } from "@/components/modals/closed-lost-modal";

export interface DealsKanbanBoardProps {
  pipeline: {
    label: string;
    value: number;
    stages: StagesType[];
  };
}

const KanbanBoard: FC<DealsKanbanBoardProps> = (props) => {
  const {
    handleDragEnd,
    kanbanStageDeals,
    setKanbanStageDeals,
    pendingLostMove,
    handleConfirmLost,
    handleCancelLost,
    isUpdatingDeal,
  } = useDealsKanbanBoard(props);

  return (
    <>
      <DragDropContext
        autoScrollerOptions={{ startFromPercentage: 10 }}
        onDragEnd={handleDragEnd}
      >
        <div className="flex h-full gap-2 justify-start overflow-x-auto pb-2">
          {kanbanStageDeals.map((stage) => (
            <StageDeals
              key={stage.id}
              stage={stage}
              pipeline={props.pipeline}
              setKanbanStageDeals={setKanbanStageDeals}
            />
          ))}
        </div>
      </DragDropContext>

      <ClosedLostModal
        open={!!pendingLostMove}
        dealName={pendingLostMove?.dealName}
        isSubmitting={isUpdatingDeal}
        onClose={handleCancelLost}
        onConfirm={handleConfirmLost}
      />
    </>
  );
};

export default KanbanBoard;
