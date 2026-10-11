import { useMemo, useState } from "react";

import { useParams } from "next/navigation";

import { SelectPanenlOption } from "@/components/common/searchable-select-panel";
import { DEAL_STAGE_NAMES } from "@/constants/crm";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { useFetchDealDetailApi } from "@/hooks/http-api/deals/useFetchDealDetailApi";
import { usePipelineDetailApi } from "@/hooks/http-api/pipelines/usePipelineDetailApi";

export const useDealStageUpdate = () => {
  const { id: routeId } = useParams<{ id: string }>();
  const id = Number(routeId);
  const [open, setOpen] = useState(false);
  const [closeMode, setCloseMode] = useState<null | "won" | "lost">(null);
  const [pendingStageId, setPendingStageId] = useState<number | null>(null);
  const { data: dealDetail } = useFetchDealDetailApi(id);
  const { data, isLoading } = usePipelineDetailApi({
    id: dealDetail?.pipeline.id,
  });
  const { mutate: handleDealUpdate } = useDealUpdateApi({
    onSuccess: () => setOpen(false),
  });

  const stages = useMemo(() => {
    if (!data?.stages) {
      return [];
    }
    return data.stages.flatMap((stage) =>
      typeof stage.id === "number"
        ? [{ label: stage.name, value: stage.id }]
        : [],
    );
  }, [data]);

  const selectedStage = useMemo(() => {
    if (typeof dealDetail?.stage?.id !== "number") {
      return [];
    }
    return [{ value: dealDetail?.stage.id, label: dealDetail?.stage.name }];
  }, [dealDetail, stages]);

  /**
   * Terminal stages are intercepted: Closed Won demands the final value +
   * contract date, Closed Lost demands a reason. Everything else updates
   * directly.
   */
  const handleStageSelect = (
    values: SelectPanenlOption[],
  ) => {
    const stage = values[0];
    if (!stage || typeof stage.value !== "number") {
      return;
    }
    if (stage.label === DEAL_STAGE_NAMES.CLOSED_WON) {
      setPendingStageId(stage.value);
      setCloseMode("won");
      setOpen(false);
      return;
    }
    if (stage.label === DEAL_STAGE_NAMES.CLOSED_LOST) {
      setPendingStageId(stage.value);
      setCloseMode("lost");
      setOpen(false);
      return;
    }
    handleDealUpdate({ stageId: stage.value, id });
  };

  const handleCloseDialogClose = () => {
    setCloseMode(null);
    setPendingStageId(null);
  };

  return {
    handleDealUpdate,
    handleStageSelect,
    handleCloseDialogClose,
    closeMode,
    pendingStageId,
    isLoading,
    stages,
    pipeline: data,
    pipelineStages: data?.stages,
    id,
    selectedStage,
    open,
    setOpen,
    dealDetail,
  };
};
