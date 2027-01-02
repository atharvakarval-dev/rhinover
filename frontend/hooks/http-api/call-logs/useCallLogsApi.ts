import { refreshCrm } from "../refresh-crm";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchCallLogsService,
  fetchCallLogDetailService,
  createCallLogService,
  updateCallLogService,
  deleteCallLogService,
} from "@/services/call-logs/call-logs-service";
import {
  ICallLog,
  CreateCallLogPayload,
  UpdateCallLogPayload,
  ListCallLogsParams,
  ListCallLogsResponse,
} from "@/services/call-logs/icall-logs-service";

export const useCallLogsListApi = (parameters?: ListCallLogsParams) => {
  return useQuery<ListCallLogsResponse, Error>({
    queryKey: ["call-logs-list", parameters],
    queryFn: () => fetchCallLogsService(parameters),
  });
};

export const useCallLogDetailApi = (id?: number | string | null) => {
  return useQuery<ICallLog, Error>({
    queryKey: ["call-log-detail", id],
    queryFn: () => fetchCallLogDetailService(id!),
    enabled: !!id,
  });
};

export const useCallLogCreateApi = () => {
  const queryClient = useQueryClient();

  return useMutation<ICallLog, Error, CreateCallLogPayload>({
    mutationFn: (payload: CreateCallLogPayload) => createCallLogService(payload),
    onSuccess: async () => {
      await refreshCrm(queryClient, "call-logs-list", "timeline", "deal-detail", "lead-detail");
    },
  });
};

export const useCallLogUpdateApi = () => {
  const queryClient = useQueryClient();

  return useMutation<ICallLog, Error, UpdateCallLogPayload>({
    mutationFn: (payload: UpdateCallLogPayload) => updateCallLogService(payload),
    onSuccess: async () => {
      await refreshCrm(queryClient, "call-logs-list", "call-log-detail", "timeline");
    },
  });
};

export const useCallLogDeleteApi = () => {
  const queryClient = useQueryClient();

  return useMutation<{ success: boolean }, Error, number | string>({
    mutationFn: (id: number | string) => deleteCallLogService(id),
    onSuccess: async () => {
      await refreshCrm(queryClient, "call-logs-list", "timeline");
    },
  });
};
