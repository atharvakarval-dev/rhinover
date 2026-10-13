import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import type {
  InteractionRequest,
  InteractionResponse,
  ActivityFollowRequest,
  ActivityFollowResponse,
  TimelineRequest,
  TimelineResponse,
} from "./timeline-types";

export const createInteractionService = (
  params: InteractionRequest,
): Promise<InteractionResponse> =>
  handleRequest<InteractionResponse, InteractionRequest>(
    "post",
    `${apiEndpoints.activities}/interactions`,
    params,
  );

export const activityTimelineService = (
  params: TimelineRequest,
): Promise<TimelineResponse> =>
  handleRequest<TimelineResponse, TimelineRequest>(
    "get",
    `${apiEndpoints.activities}/timeline`,
    params,
  );

export const activityFollowStatusService = (
  params: ActivityFollowRequest,
): Promise<ActivityFollowResponse> =>
  handleRequest<ActivityFollowResponse, ActivityFollowRequest>(
    "get",
    `${apiEndpoints.activities}/follows/status`,
    params,
  );

export const followActivityService = (
  params: ActivityFollowRequest,
): Promise<ActivityFollowResponse> =>
  handleRequest<ActivityFollowResponse, ActivityFollowRequest>(
    "post",
    `${apiEndpoints.activities}/follows`,
    params,
  );

export const unfollowActivityService = (
  params: ActivityFollowRequest,
): Promise<ActivityFollowResponse> =>
  handleRequest<ActivityFollowResponse, ActivityFollowRequest>(
    "delete",
    `${apiEndpoints.activities}/follows?trackableType=${encodeURIComponent(params.trackableType)}&trackableId=${encodeURIComponent(params.trackableId)}`,
    params,
  );
