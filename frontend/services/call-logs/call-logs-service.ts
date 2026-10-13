import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ICallLog,
  CreateCallLogPayload,
  UpdateCallLogPayload,
  ListCallLogsParams,
  ListCallLogsResponse,
} from "./icall-logs-service";

export const fetchCallLogsService = async (
  params?: ListCallLogsParams,
): Promise<ListCallLogsResponse> =>
  handleRequest("get", apiEndpoints.callLogs, params);

export const fetchCallLogDetailService = async (
  id: number | string,
): Promise<ICallLog> =>
  handleRequest("get", `${apiEndpoints.callLogs}/${id}`);

export const createCallLogService = async (
  payload: CreateCallLogPayload,
): Promise<ICallLog> =>
  handleRequest("post", apiEndpoints.callLogs, payload);

export const updateCallLogService = async ({
  id,
  ...payload
}: UpdateCallLogPayload): Promise<ICallLog> =>
  handleRequest("patch", `${apiEndpoints.callLogs}/${id}`, payload);

export const deleteCallLogService = async (
  id: number | string,
): Promise<{ success: boolean }> =>
  handleRequest("delete", `${apiEndpoints.callLogs}/${id}`);
