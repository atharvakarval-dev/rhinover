import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchFacebookPagesService,
  connectFacebookPageService,
  deleteFacebookPageService,
  fetchMetaFormsForPageService,
  fetchFacebookFormsService,
  saveFacebookFormService,
  deleteFacebookFormService,
  manualSyncFormLeadsService,
  fetchLeadSyncLogsService,
  retryLeadSyncService,
} from "@/services/lead-sync/lead-sync-service";
import {
  IFacebookPage,
  IFacebookLeadForm,
  ILeadSyncLog,
  ConnectFacebookPagePayload,
  SaveFacebookLeadFormPayload,
  ListLeadSyncLogsParams,
  ListLeadSyncLogsResponse,
} from "@/services/lead-sync/ilead-sync-service";

export const LEAD_SYNC_KEYS = {
  pages: ["lead-sync", "pages"] as const,
  forms: ["lead-sync", "forms"] as const,
  metaForms: (pageId: string) => ["lead-sync", "meta-forms", pageId] as const,
  logs: (params?: ListLeadSyncLogsParams) => ["lead-sync", "logs", params] as const,
};

export const useFacebookPagesApi = () => {
  return useQuery<IFacebookPage[], Error>({
    queryKey: LEAD_SYNC_KEYS.pages,
    queryFn: fetchFacebookPagesService,
    staleTime: 60 * 1000,
  });
};

export const useConnectFacebookPageApi = (onSuccess?: (data: IFacebookPage) => void) => {
  const queryClient = useQueryClient();
  return useMutation<IFacebookPage, Error, ConnectFacebookPagePayload>({
    mutationFn: connectFacebookPageService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.pages });
      onSuccess?.(data);
    },
  });
};

export const useDeleteFacebookPageApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: deleteFacebookPageService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.pages });
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.forms });
      onSuccess?.();
    },
  });
};

export const useFacebookFormsApi = () => {
  return useQuery<IFacebookLeadForm[], Error>({
    queryKey: LEAD_SYNC_KEYS.forms,
    queryFn: fetchFacebookFormsService,
    staleTime: 60 * 1000,
  });
};

export const useSaveFacebookFormApi = (onSuccess?: (data: IFacebookLeadForm) => void) => {
  const queryClient = useQueryClient();
  return useMutation<IFacebookLeadForm, Error, SaveFacebookLeadFormPayload>({
    mutationFn: saveFacebookFormService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.forms });
      onSuccess?.(data);
    },
  });
};

export const useDeleteFacebookFormApi = (onSuccess?: () => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean }, Error, number>({
    mutationFn: deleteFacebookFormService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.forms });
      onSuccess?.();
    },
  });
};

export const useManualSyncFormLeadsApi = (
  onSuccess?: (data: { totalFetched: number; imported: number; duplicates: number; failed: number }) => void,
) => {
  const queryClient = useQueryClient();
  return useMutation<
    { totalFetched: number; imported: number; duplicates: number; failed: number },
    Error,
    string
  >({
    mutationFn: manualSyncFormLeadsService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: LEAD_SYNC_KEYS.forms });
      queryClient.invalidateQueries({ queryKey: ["lead-sync", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      onSuccess?.(data);
    },
  });
};

export const useLeadSyncLogsApi = (params?: ListLeadSyncLogsParams) => {
  return useQuery<ListLeadSyncLogsResponse, Error>({
    queryKey: LEAD_SYNC_KEYS.logs(params),
    queryFn: () => fetchLeadSyncLogsService(params),
    refetchInterval: 10000,
  });
};

export const useRetryLeadSyncApi = (onSuccess?: (data: { success: boolean; leadId?: number }) => void) => {
  const queryClient = useQueryClient();
  return useMutation<{ success: boolean; leadId?: number }, Error, number>({
    mutationFn: retryLeadSyncService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["lead-sync", "logs"] });
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      onSuccess?.(data);
    },
  });
};
