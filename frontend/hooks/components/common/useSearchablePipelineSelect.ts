import { useEffect, useMemo, useState } from "react";

import { SearchablePipelineProps } from "@/components/common/searchable-pipeline-select";
import { usePipelinesSearchApi } from "@/hooks/http-api/pipelines/usePipelineSearchApi";
import { getStoredPipeline } from "@/store/local-storage";

export const useSearchablePipelineSelect = (props: SearchablePipelineProps) => {
  const { enabled, onLoading, enableDefaultSelect, onSelectionChange } = props;
  const [searchQuery, setSearchQuery] = useState("");

  const { data, isLoading: isSearching } = usePipelinesSearchApi(
    { query: searchQuery },
    enabled,
  );

  useEffect(() => {
    if (onLoading) {
      onLoading(isSearching);
    }
  }, [isSearching, onLoading]);

  useEffect(() => {
    if (
      enableDefaultSelect &&
      data?.pipelines &&
      data.pipelines.length > 0
    ) {
      const locallyStoredPipeline = getStoredPipeline();
      if (locallyStoredPipeline) {
        onSelectionChange([locallyStoredPipeline]);
      } else {
        onSelectionChange([
          {
            value: data.pipelines[0].id,
            label: data.pipelines[0].name,
            stages: data.pipelines[0].stages,
          },
        ]);
      }
    }
  }, [data, enableDefaultSelect, onSelectionChange]);

  const pipelinesSearchResult = useMemo(() => {
    if (data?.pipelines && data.pipelines.length > 0) {
      return data.pipelines.map((pipeline) => ({
        value: pipeline.id,
        label: pipeline.name,
        stages: pipeline.stages,
      }));
    }
    return [];
  }, [data]);

  return { setSearchQuery, pipelinesSearchResult, isSearching };
};
