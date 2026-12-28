import { useEffect, useMemo, useRef, useState } from "react";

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

  const onSelectionChangeRef = useRef(onSelectionChange);
  useEffect(() => {
    onSelectionChangeRef.current = onSelectionChange;
  });

  const onLoadingRef = useRef(onLoading);
  useEffect(() => {
    onLoadingRef.current = onLoading;
  });

  useEffect(() => {
    onLoadingRef.current?.(isSearching && !props.selected.length && !searchQuery);
  }, [isSearching, props.selected.length, searchQuery]);

  const hasSelectedDefaultRef = useRef(false);

  useEffect(() => {
    if (
      enabled && enableDefaultSelect && !props.selected.length && !searchQuery &&
      !hasSelectedDefaultRef.current &&
      data?.pipelines &&
      data.pipelines.length > 0
    ) {
      hasSelectedDefaultRef.current = true;
      const locallyStoredPipeline = getStoredPipeline();
      const selected = data.pipelines.find((pipeline) => pipeline.id === locallyStoredPipeline?.value)
        ?? data.pipelines[0];
      onSelectionChangeRef.current([{
        value: selected.id,
        label: selected.name,
        stages: selected.stages,
      }]);
    }
  }, [data, enabled, enableDefaultSelect, props.selected.length, searchQuery]);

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
