"use client";

import React, { useMemo } from "react";
import { Check, ChevronsUpDown, Trophy, XCircle } from "lucide-react";
import { useDealStageUpdate } from "@/hooks/containers/deals/useDealStageUpdate";
import { Popover } from "@/components/common/popover";
import SearchableSelectPanel from "@/components/common/searchable-select-panel";
import DealStageCloseDialog from "./deal-stage-close-dialog";
import { DEAL_STAGE_NAMES } from "@/constants/crm";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DealPipelineStepperProps {
  className?: string;
}

export const DealPipelineStepper = ({ className }: DealPipelineStepperProps) => {
  const {
    id,
    handleStageSelect,
    handleCloseDialogClose,
    closeMode,
    pendingStageId,
    dealDetail,
    stages,
    pipelineStages,
    selectedStage,
    open,
    setOpen,
  } = useDealStageUpdate();

  const currentStage = selectedStage[0];
  const isWon = currentStage?.label === DEAL_STAGE_NAMES.CLOSED_WON;
  const isLost = currentStage?.label === DEAL_STAGE_NAMES.CLOSED_LOST;
  const isClosed = isWon || isLost;

  // Find Won & Lost stages for quick actions
  const wonStage = useMemo(
    () => stages.find((s) => s.label === DEAL_STAGE_NAMES.CLOSED_WON),
    [stages]
  );
  const lostStage = useMemo(
    () => stages.find((s) => s.label === DEAL_STAGE_NAMES.CLOSED_LOST),
    [stages]
  );

  // Active progression stages (exclude Closed Lost from linear progress path)
  const progressionStages = useMemo(() => {
    return stages.filter((s) => s.label !== DEAL_STAGE_NAMES.CLOSED_LOST);
  }, [stages]);

  const currentIndex = useMemo(() => {
    if (!currentStage) return -1;
    return progressionStages.findIndex((s) => s.value === currentStage.value);
  }, [progressionStages, currentStage]);

  const getStageProbability = (stageId: number) => {
    const meta = pipelineStages?.find((ps) => ps.id === stageId);
    return meta?.probability;
  };

  return (
    <>
      <div
        className={cn(
          "w-full rounded-[6px] border border-charcoal-100 bg-pure-white p-3 sm:p-4 shadow-xs",
          className
        )}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[11px] font-medium uppercase tracking-wider text-spruce-600">
              Pipeline Stage
            </span>
            <div className="h-3 w-px bg-charcoal-200" />
            <span className="text-xs font-semibold text-spruce-950">
              {currentStage?.label || "No stage selected"}
            </span>

            {isWon && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-verdant-whisper text-spruce-950 border border-verdant-300">
                <Trophy className="size-3 text-spruce-900" />
                Deal Won
              </span>
            )}

            {isLost && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-zest-blush text-zest-700 border border-zest-700/30">
                <XCircle className="size-3" />
                Deal Lost
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 self-start lg:self-auto">
            {!isClosed && wonStage && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs px-2.5 rounded-full bg-verdant-whisper/80 text-spruce-900 border-verdant-300 hover:bg-verdant-300 hover:text-spruce-950 font-medium transition-all"
                onClick={() =>
                  handleStageSelect([
                    { label: wonStage.label, value: wonStage.value },
                  ])
                }
              >
                <Trophy className="size-3 mr-1 text-spruce-900" />
                Mark as Won
              </Button>
            )}

            {!isClosed && lostStage && (
              <Button
                variant="outline"
                size="sm"
                className="h-7 text-xs px-2.5 rounded-full text-zest-700 border-charcoal-200 hover:border-zest-700/50 hover:bg-zest-blush/40 font-medium transition-all"
                onClick={() =>
                  handleStageSelect([
                    { label: lostStage.label, value: lostStage.value },
                  ])
                }
              >
                <XCircle className="size-3 mr-1" />
                Mark as Lost
              </Button>
            )}

            <Popover
              open={open}
              onOpenChange={setOpen}
              trigger={
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs px-2 rounded-full text-spruce-600 hover:text-spruce-950 hover:bg-charcoal-mist border border-transparent hover:border-charcoal-100"
                >
                  <ChevronsUpDown className="size-3 mr-1" />
                  All Stages
                </Button>
              }
            >
              <SearchableSelectPanel
                options={stages}
                selected={selectedStage}
                onSelectionChange={handleStageSelect}
              />
            </Popover>
          </div>
        </div>

        {/* Horizontal Visual Stage Track */}
        <div className="relative">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {progressionStages.map((stage, index) => {
              const isCurrent = stage.value === currentStage?.value;
              const isPast = currentIndex !== -1 && index < currentIndex;
              const isFuture = currentIndex === -1 || index > currentIndex;
              const probability = getStageProbability(stage.value);

              return (
                <button
                  key={stage.value}
                  type="button"
                  onClick={() =>
                    handleStageSelect([{ label: stage.label, value: stage.value }])
                  }
                  className={cn(
                    "group relative flex-1 min-w-[130px] sm:min-w-[145px] py-2 px-3 rounded-[4px] border text-left transition-all cursor-pointer flex flex-col justify-between select-none",
                    isCurrent &&
                      "bg-spruce-900 text-pure-white border-spruce-900 shadow-sm ring-2 ring-verdant-300/50",
                    isPast &&
                      "bg-verdant-whisper/80 text-spruce-900 border-verdant-300/80 hover:bg-verdant-whisper hover:border-verdant-300",
                    isFuture &&
                      "bg-pure-white text-spruce-600 border-charcoal-100 hover:border-spruce-300 hover:text-spruce-950 hover:bg-charcoal-mist/60"
                  )}
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "flex size-4 items-center justify-center rounded-full text-[10px] font-semibold transition-colors",
                          isCurrent && "bg-verdant-300 text-spruce-950",
                          isPast && "bg-spruce-900 text-pure-white",
                          isFuture && "bg-charcoal-100 text-spruce-600 group-hover:bg-spruce-200 group-hover:text-spruce-900"
                        )}
                      >
                        {isPast ? (
                          <Check className="size-2.5 stroke-[3]" />
                        ) : (
                          index + 1
                        )}
                      </span>
                      <span
                        className={cn(
                          "text-[10px] uppercase tracking-wider font-mono",
                          isCurrent ? "text-spruce-200" : "text-spruce-500"
                        )}
                      >
                        Step {index + 1}
                      </span>
                    </span>

                    {typeof probability === "number" && (
                      <span
                        className={cn(
                          "text-[10px] font-mono font-medium px-1.5 py-0.2 rounded-[2px]",
                          isCurrent
                            ? "bg-spruce-700 text-verdant-300"
                            : isPast
                            ? "bg-verdant-200/60 text-spruce-900"
                            : "bg-charcoal-100 text-spruce-600"
                        )}
                      >
                        {probability}%
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        "text-xs font-medium truncate block",
                        isCurrent && "text-pure-white font-semibold",
                        isPast && "text-spruce-950",
                        isFuture && "text-spruce-800"
                      )}
                    >
                      {stage.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <DealStageCloseDialog
        mode={closeMode}
        dealId={id}
        stageId={pendingStageId}
        defaultAmount={dealDetail?.amount}
        defaultCurrency={dealDetail?.currency}
        onClose={handleCloseDialogClose}
      />
    </>
  );
};

export default DealPipelineStepper;
