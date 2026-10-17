"use client";

import React from "react";

import { GripVertical, Trash, PlusCircle, Pencil, X, Clock } from "lucide-react";

import { Icon } from "@/components/common/icon";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { usePipelineDetail } from "@/hooks/containers/pipelines/usePipelineDetail";

const PipelineDetail = () => {
  const {
    isLoading,
    pipelineDetail,
    stages,
    stagesList,
    pipelineName,
    pipelineEdit,
    setPipelineEdit,
    setPipelineName,
    handleStageNameChange,
    handleStageProbabilityChange,
    handleStageMaxDwellHoursChange,
    handleAddStage,
    handleRemoveStage,
    handleSaveStages,
    handleCancelChanges,
    hasChanges,
    isPending,
  } = usePipelineDetail();

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Customer.io Pipeline Header Card */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="text-[11px] font-medium tracking-wide uppercase text-spruce-600 mb-1">
              Funnel Blueprint
            </div>
            <div className="flex items-center gap-3">
              {!pipelineEdit ? (
                <h2 className="text-2xl font-normal tracking-tight text-spruce-950 font-display">
                  {pipelineDetail?.name}
                </h2>
              ) : (
                <div className="max-w-md w-full">
                  <Input
                    value={pipelineName}
                    onChange={(e) => setPipelineName(e.target.value)}
                    placeholder="Pipeline name..."
                    className="h-10 text-lg font-medium"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {pipelineEdit ? (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5"
                onClick={() => setPipelineEdit(false)}
              >
                <Icon icon={X} size="sm" />
                Done Editing
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                className="rounded-full gap-1.5"
                onClick={() => setPipelineEdit(true)}
              >
                <Icon icon={Pencil} size="sm" />
                Edit Blueprint
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Stages Configuration Section */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-base font-normal text-spruce-950 font-display">
              Funnel Stage Sequence & Conversion Probabilities
            </h3>
            <p className="text-xs text-spruce-700 font-light mt-0.5">
              Drag to arrange sequence order. Win probabilities dynamically compute weighted pipeline value.
            </p>
          </div>

          {pipelineEdit && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleAddStage}
              className="rounded-full gap-1.5 h-8 text-xs font-[475]"
            >
              <Icon icon={PlusCircle} size="sm" />
              Add Next Stage
            </Button>
          )}
        </div>

        <div className="rounded-[2px] border border-charcoal-100 overflow-hidden">
          <Table>
            <TableHeader className="bg-charcoal-mist/60">
              <TableRow className="border-b border-charcoal-100 hover:bg-transparent">
                <TableHead className="w-12 text-center" />
                <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">
                  Stage Name
                </TableHead>
                <TableHead className="w-40 text-[11px] font-medium uppercase tracking-wider text-spruce-700">
                  Win Probability (%)
                </TableHead>
                <TableHead className="w-44 text-[11px] font-medium uppercase tracking-wider text-spruce-700">
                  Max Dwell SLA
                </TableHead>
                <TableHead className="w-16 text-center" />
              </TableRow>
            </TableHeader>
            <TableBody ref={stagesList}>
              {stages.map((stage, index) => (
                <TableRow
                  key={`${stage.id}-${index}`}
                  className="border-b border-charcoal-100 last:border-0 hover:bg-cream-100/50 transition-colors"
                >
                  <TableCell className="text-center">
                    {pipelineEdit && (
                      <div className="drag-handle cursor-grab active:cursor-grabbing inline-flex p-1.5 rounded-[2px] hover:bg-spruce-100 text-spruce-600 transition-colors">
                        <Icon icon={GripVertical} size="sm" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {pipelineEdit ? (
                      <Input
                        value={stage.name}
                        onChange={(e) =>
                          handleStageNameChange(index, e.target.value)
                        }
                        className="h-8 text-sm"
                      />
                    ) : (
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-spruce-100 text-spruce-800 text-[10px] font-semibold flex items-center justify-center">
                          {index + 1}
                        </span>
                        <span className="text-sm font-[475] text-spruce-950">
                          {stage.name}
                        </span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {pipelineEdit ? (
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={stage.probability || ""}
                          onChange={(e) =>
                            handleStageProbabilityChange(index, e.target.value)
                          }
                          className="h-8 w-20 text-sm"
                          placeholder="0"
                          type="number"
                          min={0}
                          max={100}
                        />
                        <span className="text-xs text-spruce-600">%</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-[2px] text-xs font-medium bg-verdant-100/80 text-verdant-800 border border-verdant-300">
                        {stage.probability}%
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {pipelineEdit ? (
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={stage.maxDwellHours ?? ""}
                          onChange={(e) =>
                            handleStageMaxDwellHoursChange(index, e.target.value)
                          }
                          className="h-8 w-20 text-sm"
                          placeholder="No SLA"
                          type="number"
                          min={1}
                        />
                        <span className="text-xs text-spruce-600">hrs max</span>
                      </div>
                    ) : (
                      <div>
                        {stage.maxDwellHours ? (
                          <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] text-xs font-medium bg-rose-50 text-rose-700 border border-rose-200">
                            <Clock className="w-3 h-3 text-rose-500" />
                            {stage.maxDwellHours} hrs max
                          </div>
                        ) : (
                          <span className="text-xs text-spruce-mist">—</span>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {pipelineEdit && stages.length > 2 ? (
                      <Icon
                        icon={Trash}
                        onClick={() => handleRemoveStage(index)}
                        className="cursor-pointer text-spruce-400 hover:text-zest-700 transition-colors"
                        size="sm"
                      />
                    ) : null}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Floating Bottom Bar with 4px Verdant halo */}
      <div
        className={`fixed bottom-0 left-0 right-0 bg-pure-white/95 backdrop-blur-md border-t border-charcoal-100 shadow-[0_-4px_24px_rgba(0,25,28,0.06)] z-50 p-4 transition-transform duration-300 ease-in-out ${
          hasChanges ? "translate-y-0" : "translate-y-full"
        }`}
      >
        <div className="flex flex-row items-center justify-between max-w-7xl mx-auto px-4">
          <div className="text-xs text-spruce-700">
            Unsaved changes to pipeline stages. Click Save Changes to commit.
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full px-5"
              onClick={handleCancelChanges}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              className="rounded-full px-6 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
              loading={isPending}
              onClick={() => {
                handleSaveStages();
              }}
            >
              Save Changes
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PipelineDetail;
