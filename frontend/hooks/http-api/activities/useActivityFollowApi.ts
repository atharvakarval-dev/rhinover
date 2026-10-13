import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  activityFollowStatusService,
  followActivityService,
  unfollowActivityService,
} from "@/services/activities/interaction-service";
import type {
  ActivityFollowRequest,
  ActivityFollowResponse,
} from "@/services/activities/timeline-types";

export const useActivityFollowApi = (params: ActivityFollowRequest) => {
  const queryClient = useQueryClient();
  const queryKey = ["activity-follow", params];
  const status = useQuery({
    queryKey,
    queryFn: () => activityFollowStatusService(params),
    enabled: params.trackableId > 0,
  });
  const update = useMutation<
    ActivityFollowResponse,
    Error,
    { follow: boolean }
  >({
    mutationFn: ({ follow }) =>
      follow ? followActivityService(params) : unfollowActivityService(params),
    onSuccess: (response) => {
      queryClient.setQueryData(queryKey, response);
      queryClient.invalidateQueries({ queryKey });
    },
  });

  return { ...status, update };
};
