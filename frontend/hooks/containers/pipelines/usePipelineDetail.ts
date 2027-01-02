import { useEffect, useCallback, useMemo, useState } from "react";

import { useDragAndDrop } from "@formkit/drag-and-drop/react";
import { useParams } from "next/navigation";

import { usePipelineDetailApi } from "@/hooks/http-api/pipelines/usePipelineDetailApi";
import { usePipelineUpdateApi } from "@/hooks/http-api/pipelines/usePipelineUpdateApi";
import { StageType } from "@/services/pipelines/ipipelines-service";

export const usePipelineDetail = () => {
  const params: any = useParams();
  const [pipelineName, setPipelineName] = useState("");
  const [pipelineEdit, setPipelineEdit] = useState(false);

  const {
    data: pipelineDetail,
    isLoading,
  } = usePipelineDetailApi({ id: params.id });

  const { mutate: handlePipelineUpdate, isPending } = usePipelineUpdateApi(
    () => {
      setPipelineEdit(false);
    },
  );

  const [stagesList, stages, setStages] = useDragAndDrop<
    HTMLTableSectionElement,
    StageType
  >(pipelineDetail?.stages || [], {
    dragHandle: ".drag-handle",
    onDragend: () => {},
  });

  // Handle stage name change
  const handleStageNameChange = useCallback(
    (position: number, newName: string) => {
      setStages(
        stages.map((stage, index) =>
          index === position ? { ...stage, name: newName } : stage,
        ),
      );
    },
    [stages, setStages],
  );

  // Handle stage probability change
  const handleStageProbabilityChange = useCallback(
    (position: number, newProbability: string) => {
      setStages(
        stages.map((stage, index) =>
          index === position
            ? { ...stage, probability: parseInt(newProbability) }
            : stage,
        ),
      );
    },
    [stages, setStages],
  );

  // Handle stage max dwell hours change
  const handleStageMaxDwellHoursChange = useCallback(
    (position: number, newHours: string) => {
      const parsed = newHours.trim() === "" ? null : parseInt(newHours, 10);
      setStages(
        stages.map((stage, index) =>
          index === position
            ? { ...stage, maxDwellHours: isNaN(parsed as number) ? null : parsed }
            : stage,
        ),
      );
    },
    [stages, setStages],
  );

  // Check if there are any changes
  const hasChanges = useMemo(() => {
    if (!pipelineEdit || !pipelineDetail) return false;
    if (pipelineDetail?.stages.length !== stages.length) {
      return true;
    }

    if (pipelineName !== pipelineDetail.name) {
      return true;
    }

    // Check if order changed
    const orderChanged = stages.some((stage, index) => {
      const originalStage = pipelineDetail.stages?.[index];
      return originalStage?.id !== stage.id;
    });

    if (orderChanged) {
      return true;
    }

    // Check if names, probabilities, or maxDwellHours changed
    const dataChanged = stages.some((stage) => {
      const originalStage = pipelineDetail.stages?.find(
        (s) => s.id === stage.id,
      );
      return (
        originalStage?.name !== stage.name ||
        originalStage?.probability !== stage.probability ||
        (originalStage?.maxDwellHours ?? null) !== (stage.maxDwellHours ?? null)
      );
    });

    return dataChanged;
  }, [pipelineEdit, stages, pipelineName, pipelineDetail?.stages]);

  // Add new stage
  const handleAddStage = useCallback(() => {
    const newStage: StageType = {
      name: "",
      probability: stages[0]?.probability ?? 0,
      sequenceNo: stages.length + 1,
    };
    setStages([...stages, newStage]);
  }, [stages, setStages]);

  // Remove stage
  const handleRemoveStage = useCallback(
    (position: number) => {
      if (stages.length <= 1) {
        return;
      } // Prevent removing the last stage
      const filteredStages = stages.filter(
        (_stage, index) => index !== position,
      );
      setStages(filteredStages);
    },
    [stages, setStages],
  );

  // Cancel/Reset changes
  const handleCancelChanges = useCallback(() => {
    if (pipelineDetail?.stages) {
      setStages([...pipelineDetail.stages]);
      setPipelineName(pipelineDetail.name);
    }
  }, [pipelineDetail, setStages]);

  // Save all stage changes (names, probability, maxDwellHours, and order)
  const handleSaveStages = useCallback(() => {
    const updatedStages = stages.map((stage, index) => ({
      id: stage.id,
      name: stage.name,
      probability: stage.probability,
      sequenceNo: index + 1,
      maxDwellHours:
        stage.maxDwellHours !== null && stage.maxDwellHours !== undefined && stage.maxDwellHours !== ("" as any)
          ? Number(stage.maxDwellHours)
          : null,
    }));

    const payload = {
      id: params.id,
      name: pipelineName,
      stages: updatedStages,
    };

    handlePipelineUpdate(payload);
  }, [stages, params.id, pipelineName, handlePipelineUpdate]);

  // Background refreshes must preserve edits in progress.
  useEffect(() => {
    if (!pipelineDetail?.stages || pipelineEdit) {
      return;
    }
    const timer = window.setTimeout(() => {
      setStages([...pipelineDetail.stages]);
      setPipelineName(pipelineDetail.name);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [pipelineDetail, pipelineEdit]);

  return {
    pipelineDetail,
    isLoading,
    stages,
    stagesList,
    pipelineEdit,
    setPipelineEdit,
    handleStageNameChange,
    handleStageProbabilityChange,
    handleStageMaxDwellHoursChange,
    handleAddStage,
    handleRemoveStage,
    handleSaveStages,
    handleCancelChanges,
    hasChanges,
    isPending,
    pipelineName,
    setPipelineName,
  };
};
