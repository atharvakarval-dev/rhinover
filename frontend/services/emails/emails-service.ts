import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import {
  TrackEmailClickRequestType,
  TrackEmailClickResponseType,
} from "./iemails-service";

export const trackEmailClickService = ({
  id,
}: TrackEmailClickRequestType): Promise<TrackEmailClickResponseType> =>
  handleRequest("post", `${apiEndpoints.emails}/${id}/click`);
