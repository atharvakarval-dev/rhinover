import { useCallback, useMemo, useState } from "react";
import { debounce } from "lodash";
import { SelectOption } from "@/components/common/searchable-select";
import { StagesType } from "@/services/deals/ideals-service";
import { storePipeline } from "@/store/local-storage";
import React from "react";

interface PipelineOption extends SelectOption {
  value: number;
  label: string;
  stages: StagesType[];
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

  const handleDealSearch = useMemo(
    () =>
      debounce((value: string) => {
        setFilters((current) => ({ ...current, search: value }));
      }, 500),
    [],
  );

  const handlePipelineChange = useCallback((pipeline: SelectOption[]) => {
    storePipeline(pipeline[0]);
    setFilters((current) => ({
      ...current,
      pipeline: pipeline as PipelineOption[],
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
