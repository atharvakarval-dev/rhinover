import { useCallback, useState } from "react";

import { debounce } from "lodash";

import {
  SelectOption,
} from "@/components/common/searchable-select";
import { storePipeline } from "@/store/local-storage";

export const useDeals = () => {
    const [pipelineLoading, setPipelineLoading] = useState(false);
    const [filters, setFilters] = useState({ pipeline: [], search: '', created_between: { from: '', to: '' } });

    const handleFilterApply = (values: any) => {
      setFilters({ ...filters, ...values });
    };

    const handleDealSearch = useCallback(debounce((value) => {
      setFilters({ ...filters, search: value });
    }, 500), []);

    const handlePipelineChange = (pipeline: SelectOption[]) => {
      storePipeline(pipeline[0]);
      setFilters({ ...filters, pipeline });
    }

    return {
      handleFilterApply,
      handleDealSearch,
      handlePipelineChange,
      filters,
      pipelineLoading,
      setPipelineLoading,
    };
}