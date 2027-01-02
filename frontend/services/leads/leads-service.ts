import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  ConvertToDealRequestType,
  ConvertToDealResponseType,
  CreateLeadRequestType,
  LeadKanbanColumnType,
  LeadType,
  LeadsListRequestType,
  LeadsListResponseType,
  UpdateLeadRequestType,
} from "./ileads-service";

export const fetchLeadsListService = async (
  params?: LeadsListRequestType,
): Promise<LeadsListResponseType> =>
  handleRequest("get", apiEndpoints.leads, params);

export const fetchLeadKanbanService = async (): Promise<
  LeadKanbanColumnType[]
> => handleRequest("get", apiEndpoints.leadsKanban);

export const fetchLeadDetailService = async (
  id: number | string,
): Promise<LeadType> => handleRequest("get", `${apiEndpoints.leads}/${id}`);

export const createLeadService = async (
  payload: CreateLeadRequestType,
): Promise<LeadType> => handleRequest("post", apiEndpoints.leads, payload);

export const updateLeadService = async ({
  id,
  ...payload
}: UpdateLeadRequestType): Promise<LeadType> =>
  handleRequest("patch", `${apiEndpoints.leads}/${id}`, payload);

export const archiveLeadService = async (
  id: number,
): Promise<{ success: boolean }> =>
  handleRequest("delete", `${apiEndpoints.leads}/${id}`);

export const restoreLeadService = async (
  id: number,
): Promise<{ success: boolean }> =>
  handleRequest("post", `${apiEndpoints.leads}/${id}/restore`);

export const permanentDeleteLeadService = async (
  id: number,
): Promise<{ success: boolean }> =>
  handleRequest("delete", `${apiEndpoints.leads}/${id}/permanent`);

export const convertLeadToDealService = async ({
  leadId,
  ...payload
}: ConvertToDealRequestType): Promise<ConvertToDealResponseType> =>
  handleRequest("post", `${apiEndpoints.leads}/${leadId}/convert`, payload);

export const fetchLeadJourneyService = async (
  id: number | string,
): Promise<any> => handleRequest("get", apiEndpoints.leadJourney(id));
