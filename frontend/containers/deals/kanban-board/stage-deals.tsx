"use client";

import React, { FC } from "react";

import { Draggable } from "@hello-pangea/dnd";
import { Plus } from "lucide-react";
import Link from "next/link";

import { StrictModeDroppable } from "@/components/common/strict-mode-droppable";
import { SelectOption } from "@/components/common/searchable-select";
import { DealCreateForm } from "@/components/forms/deal-create-form";
import { ROUTES } from "@/constants/routes";
import { useStageDeals } from "@/hooks/containers/deals/useStageDeals";
import { formatAmount } from "@/utils/currency";
import { formatDateAndTime } from "@/utils/date";

import { DealPriorityTag } from "../components/deal-priority/priority-tag";
import { SlaBadge } from "@/components/common/sla-badge";

export interface StageDealsProps {
  stage: {
    id: number;
    name: string;
  };
  pipeline: SelectOption;
  search?: string;
  isUpdating: boolean;
}

const StageDeals: FC<StageDealsProps> = (props) => {
  const { data, isLoading, isFetching, isPlaceholderData, isError, refetch, loadMore } =
    useStageDeals(props.stage.id, props.search, props.isUpdating);
  const deals = data?.deals ?? [];
  const dealCount = data?.total ?? 0;

  return (
    <div className="h-full min-w-75 bg-charcoal-mist border border-charcoal-100 px-2.5 py-1.5 overflow-hidden rounded-[2px] flex flex-col">
      {/* Column Header */}
      <div className="flex items-center justify-between bg-pure-white border border-charcoal-100 px-3 py-2 my-1.5 rounded-[2px]">
        <div className="flex items-center gap-2 truncate">
          <span className="text-sm font-[475] text-spruce-900 truncate">
            {props.stage.name}
          </span>
          <span className="text-[11px] font-[475] text-spruce-mist bg-charcoal-mist px-1.5 py-0.2 rounded-[2px] border border-charcoal-100">
            {isLoading && data === undefined ? "…" : dealCount}
          </span>
        </div>
        <DealCreateForm
          defaultPipeline={[
            {
              label: props.pipeline.label,
              value: props.pipeline.value,
              stages: props.pipeline.stages,
            },
          ]}
          defaultStage={[{ value: props.stage.id, label: props.stage.name }]}
          triggerClassName="p-0 size-6.5 rounded-full bg-spruce-900 hover:bg-spruce-800 text-pure-white flex items-center justify-center border-0 shadow-2xs transition-transform active:scale-95 cursor-pointer shrink-0"
        >
          <Plus className="size-3.5 text-pure-white stroke-[2.5]" />
        </DealCreateForm>
      </div>

      {/* Column Droppable Area */}
      <div className="h-full flex-1 overflow-hidden">
        <StrictModeDroppable
          ignoreContainerClipping
          droppableId={`${props.stage.id}`}
          direction="vertical"
        >
          {(provided, snapshot) => (
            <div
              ref={provided.innerRef}
              {...provided.droppableProps}
              className={`h-full pb-20 transition-colors duration-200 overflow-y-auto px-0.5 ${snapshot.isDraggingOver ? "bg-verdant-whisper/40" : ""
                }`}
            >
              {isLoading && <div className="p-3 text-xs text-spruce-mist">Loading deals…</div>}
              {isError && !data && (
                <div className="p-3 text-xs text-spruce-mist">
                  Could not load deals.{" "}
                  <button type="button" className="underline" onClick={() => void refetch()}>Retry</button>
                </div>
              )}
              {deals.map((deal, index) => (
                <Draggable
                  key={deal.id}
                  draggableId={String(deal.id)}
                  index={index}
                  isDragDisabled={props.isUpdating || isPlaceholderData}
                >
                  {(prvd, snapshot) => (
                    <div
                      ref={prvd.innerRef}
                      {...prvd.draggableProps}
                      {...prvd.dragHandleProps}
                      className={`bg-pure-white p-3 mb-2 rounded-[2px] border border-charcoal-100 transition-all ${snapshot.isDragging
                          ? "shadow-[0_0_0_4px_#abffae] border-spruce-700/50"
                          : "hover:border-spruce-700/40 hover:shadow-[0_0_0_4px_rgba(171,255,174,0.4)]"
                        }`}
                    >
                      <Link href={`${ROUTES.DEALS.url}/${deal.id}`} className="block">
                        <span className="text-sm font-[475] text-spruce-900 hover:text-spruce-700 line-clamp-2">
                          {deal.name}{deal.closedLostReason && <span className="ml-2 text-red-700">Closed lost</span>}
                        </span>
                      </Link>

                      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-charcoal-100 text-xs">
                        <span className="font-[475] text-spruce-900 text-xs">
                          {deal.amount ? formatAmount(deal.amount, deal.currency) : "--"}
                        </span>
                        <DealPriorityTag priority={deal.priority} />
                      </div>

                      {deal.closeDate && (
                        <div className="mt-1 text-[11px] text-spruce-mist font-[475]">
                          Close: {formatDateAndTime(deal.closeDate)}
                        </div>
                      )}

                      {deal.slaStatus && deal.slaStatus !== "NOT_APPLICABLE" && (
                        <div className="mt-2 pt-2 border-t border-charcoal-100 flex items-center justify-between gap-1.5 flex-wrap">
                          <SlaBadge
                            status={deal.slaStatus}
                            dueAt={deal.slaDueAt}
                            firstResponseAt={deal.firstResponseAt}
                            createdAt={deal.createdAt ? String(deal.createdAt) : null}
                            compact
                          />
                          {deal.source === "RHINO_SDK" && (
                            <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded-[2px] border border-emerald-200">
                              ⚡ Web Lead
                            </span>
                          )}
                        </div>
                      )}

                      {deal.stageDwellStatus === "BREACHED" && (
                        <div className="mt-1.5 flex items-center gap-1 text-[10px] font-semibold text-rose-700 bg-rose-50 px-1.5 py-0.5 rounded-[2px] border border-rose-200 w-fit">
                          ⚠️ Stagnant in Stage
                        </div>
                      )}
                    </div>
                  )}
                </Draggable>
              ))}
              {provided.placeholder}
              {deals.length < dealCount && deals.length < 10000 && (
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={isFetching}
                  className="w-full py-2 text-xs text-spruce-700 hover:underline disabled:opacity-50"
                >
                  {isFetching ? "Loading…" : "Load more deals"}
                </button>
              )}
              {snapshot.isDraggingOver && (
                <div className="flex h-16 items-center justify-center border border-dashed border-verdant-300 rounded-[2px] bg-verdant-whisper/50 my-2">
                  <span className="text-xs font-[475] text-spruce-900">Drop deal here</span>
                </div>
              )}
            </div>
          )}
        </StrictModeDroppable>
      </div>
    </div>
  );
};

export default React.memo(StageDeals);
