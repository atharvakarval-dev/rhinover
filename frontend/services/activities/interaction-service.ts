import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import type {
  InteractionRequest,
  InteractionResponse,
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
