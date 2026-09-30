import { SearchablePipelineProps } from "@/components/common/searchable-pipeline-select";
import { usePipelinesSearchApi } from "@/hooks/http-api/pipelines/usePipelineSearchApi";
import { getStoredPipeline } from "@/store/local-storage";
import { useEffect, useMemo, useState } from "react";

export const useSearchablePipelineSelect = (props: SearchablePipelineProps) => {
    const [searchQuery, setSearchQuery] = useState('');

    const { data, isLoading: isSearching } = usePipelinesSearchApi({ query: searchQuery }, props.enabled);

    useEffect(() => {
        if(props.onLoading) {
            props.onLoading(isSearching);
        }
    }, [isSearching]);

    useEffect(() => {
        if(props.enableDefaultSelect && data?.pipelines && data.pipelines.length > 0) {
            const locallyStoredPipeline = getStoredPipeline();
            if(locallyStoredPipeline) {
                props.onSelectionChange([locallyStoredPipeline]);
            } else {
                props.onSelectionChange([{ 
                    value: data.pipelines[0].id, 
                    label: data.pipelines[0].name, 
                    stages: data.pipelines[0].stages
                }]);
            }
        }
    }, [data]);

    const pipelinesSearchResult = useMemo(() => {
        if(data?.pipelines && data.pipelines.length > 0) {
            return data.pipelines.map((pipeline) => ({ value: pipeline.id, label: pipeline.name, stages: pipeline.stages }));
        }
        return [];
    }, [data])

    return { setSearchQuery, pipelinesSearchResult, isSearching }
}