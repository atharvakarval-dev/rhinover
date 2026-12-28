import { useCallback, useState } from "react";
import { SelectOption } from "@/components/common/searchable-select";
import { storePipeline } from "@/store/local-storage";

interface PipelineOption extends SelectOption {
  value: number;
  label: string;
  stages: { id?: number; name?: string }[];
}

interface DealFilters {
  pipeline: PipelineOption[];
  search: string;
  created_between: { from: string; to: string };
}

export const useDeals = () => {
  const [pipelineLoading, setPipelineLoading] = useState(false);
  const [filters, setFilters] = useState<DealFilters>({
    pipeline: [],
    search: "",
    created_between: { from: "", to: "" },
  });

  const handleFilterApply = (values: Partial<DealFilters>) => {
    setFilters((current) => ({ ...current, ...values }));
  };

  const handleDealSearch = useCallback((value: string) => {
    setFilters((current) => ({ ...current, search: value }));
  }, []);

  const handlePipelineChange = useCallback((pipeline: SelectOption[]) => {
    if (pipeline[0]) storePipeline({ label: pipeline[0].label, value: pipeline[0].value });
    setFilters((current) => ({
      ...current,
      pipeline: pipeline.filter((item) => typeof item.value === "number")
        .map((item) => ({ ...item, stages: item.stages ?? [] })) as PipelineOption[],
    }));
  }, []);

  return {
    handleFilterApply,
    handleDealSearch,
    handlePipelineChange,
    filters,
    pipelineLoading,
    setPipelineLoading,
  };
};
