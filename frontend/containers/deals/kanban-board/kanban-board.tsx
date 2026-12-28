"use client";
import React, { FC } from "react";

import { DragDropContext } from "@hello-pangea/dnd";

import { useDealsKanbanBoard } from "@/hooks/containers/deals/useDealsKanbanBoard";

import StageDeals from "./stage-deals";
import { ClosedLostModal } from "@/components/modals/closed-lost-modal";

export interface DealsKanbanBoardProps {
  pipeline: {
    label: string;
    value: number;
    stages?: { id?: number; name?: string }[];
  };
  search?: string;
}

const KanbanBoard: FC<DealsKanbanBoardProps> = (props) => {
  const {
    handleDragEnd,
    pendingLostMove,
    handleConfirmLost,
    handleCancelLost,
    isUpdatingDeal,
  } = useDealsKanbanBoard();

  return (
    <>
      <DragDropContext
        autoScrollerOptions={{ startFromPercentage: 10 }}
        onDragEnd={(result) => handleDragEnd(
          result,
          props.pipeline.stages?.find((stage) => String(stage.id) === result.destination?.droppableId)?.name,
        )}
      >
        <div className="flex h-full gap-2 justify-start overflow-x-auto pb-2">
          {props.pipeline.stages?.flatMap((stage) => typeof stage.id === "number" && stage.name
            ? [{ id: stage.id, name: stage.name }] : []).map((stage) => (
            <StageDeals
              key={stage.id}
              stage={stage}
              pipeline={props.pipeline}
              search={props.search}
              isUpdating={isUpdatingDeal}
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
