import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  IFacebookPage,
  IFacebookLeadForm,
  ILeadSyncLog,
  ConnectFacebookPagePayload,
  SaveFacebookLeadFormPayload,
  ListLeadSyncLogsParams,
  ListLeadSyncLogsResponse,
} from "./ilead-sync-service";

export const fetchFacebookPagesService = async (): Promise<IFacebookPage[]> =>
  handleRequest("get", `${apiEndpoints.leadSync}/pages`);

export const connectFacebookPageService = async (
  payload: ConnectFacebookPagePayload,
): Promise<IFacebookPage> =>
  handleRequest("post", `${apiEndpoints.leadSync}/pages`, payload);

export const deleteFacebookPageService = async (
  id: number,
): Promise<{ success: boolean }> =>
  handleRequest("delete", `${apiEndpoints.leadSync}/pages/${id}`);

export const fetchMetaFormsForPageService = async (
  pageId: string,
): Promise<any[]> =>
  handleRequest("get", `${apiEndpoints.leadSync}/pages/${pageId}/forms-from-meta`);

export const fetchFacebookFormsService = async (): Promise<IFacebookLeadForm[]> =>
  handleRequest("get", `${apiEndpoints.leadSync}/forms`);

export const saveFacebookFormService = async (
  payload: SaveFacebookLeadFormPayload,
): Promise<IFacebookLeadForm> =>
  handleRequest("post", `${apiEndpoints.leadSync}/forms`, payload);

export const deleteFacebookFormService = async (
  id: number,
): Promise<{ success: boolean }> =>
  handleRequest("delete", `${apiEndpoints.leadSync}/forms/${id}`);

export const manualSyncFormLeadsService = async (
  formId: string,
): Promise<{
  totalFetched: number;
  imported: number;
  duplicates: number;
  failed: number;
}> => handleRequest("post", `${apiEndpoints.leadSync}/forms/${formId}/sync`);

export const fetchLeadSyncLogsService = async (
  params?: ListLeadSyncLogsParams,
): Promise<ListLeadSyncLogsResponse> =>
  handleRequest("get", `${apiEndpoints.leadSync}/logs`, params);

export const retryLeadSyncService = async (
  logId: number,
): Promise<{ success: boolean; leadId?: number }> =>
  handleRequest("post", `${apiEndpoints.leadSync}/logs/${logId}/retry`);
