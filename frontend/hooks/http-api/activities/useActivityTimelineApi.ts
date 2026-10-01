import { useInfiniteQuery } from "@tanstack/react-query";

import { activityTimelineService } from "@/services/activities/interaction-service";
import type { TimelineRequest } from "@/services/activities/timeline-types";

export const useActivityTimelineApi = (params: TimelineRequest) =>
  useInfiniteQuery({
    queryKey: ["activity-timeline", params],
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) =>
      activityTimelineService({ ...params, cursor: pageParam }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    enabled: params.trackableId > 0,
  });
