import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  AssignDealContactRequestType,
  AssignDealContactResponseType,
  AssignDealCompanyRequestType,
  AssignDealCompanyResponseType,
  DealAssignCompaniesRequestType,
  DealAssignCompaniesResponseType,
  DealDetailResponseType,
  DealsCreateRequestType,
  DealsCreateResponseType,
  DealsUpdateRequestType,
  DealsUpdateResponseType,
  RemoveDealContactRequestType,
  RemoveDealContactResponseType,
  RemoveDealCompanyRequestType,
  RemoveDealCompanyResponseType,
  StageDealsRequestType,
  StageDealsResponseType,
  DealNotesListResponseType,
  DealNotesRequestParams,
  DealTasksRequestParams,
  DealTasksListResponseType,
  DealSearchRequestType,
  DealSearchResponseType,
  UpdateDealContactRoleRequestType,
  UpdateDealContactRoleResponseType,
  ListDealsRequestType,
  ListDealsResponseType,
} from "@/services/deals/ideals-service";

export const fetchDealsListService = (
  parameter?: ListDealsRequestType,
): Promise<ListDealsResponseType> =>
  handleRequest("get", apiEndpoints.deals, parameter);

export const dealCreateService = (
  body: DealsCreateRequestType,
): Promise<DealsCreateResponseType> =>
  handleRequest<DealsCreateResponseType, DealsCreateRequestType>(
    "post",
    apiEndpoints.deals,
    body,
  );

export const stageDealsService = (
  parameter: StageDealsRequestType,
): Promise<StageDealsResponseType> =>
  handleRequest("get", `${apiEndpoints.deals}/kanban`, parameter);

export const fetchDealDetailService = (
  id: number,
): Promise<DealDetailResponseType> =>
  handleRequest("get", `${apiEndpoints.deals}/${id}`);

export const updateDealService = ({
  id,
  fromStageId,
  ...parameter
}: DealsUpdateRequestType): Promise<DealsUpdateResponseType> =>
  handleRequest("patch", `${apiEndpoints.deals}/${id}`, parameter);

export const restoreDealService = (id: number): Promise<{ message: string }> =>
  handleRequest("post", apiEndpoints.deals + '/' + id + '/restore');

export const archiveDealService = (id: number): Promise<{ message: string }> =>
  handleRequest("delete", `${apiEndpoints.deals}/${id}`);

export const dealAssignCompaniesService = ({
  dealId,
  ...body
}: DealAssignCompaniesRequestType): Promise<DealAssignCompaniesResponseType> =>
  handleRequest<
    DealAssignCompaniesResponseType,
    DealAssignCompaniesRequestType
  >("post", `${apiEndpoints.deals}/${dealId}/companies/assign`, body);

export const assignDealContactService = ({
  dealId,
  ...body
}: AssignDealContactRequestType): Promise<AssignDealContactResponseType> =>
  handleRequest(
    "post",
    `${apiEndpoints.deals}/${dealId}/contacts/assign`,
    body,
  );

export const removeDealContactService = ({
  dealId,
  contactId,
}: RemoveDealContactRequestType): Promise<RemoveDealContactResponseType> =>
  handleRequest(
    "delete",
    `${apiEndpoints.deals}/${dealId}/contacts/${contactId}`,
  );

export const assignDealCompanyService = ({
  dealId,
  ...body
}: AssignDealCompanyRequestType): Promise<AssignDealCompanyResponseType> =>
  handleRequest(
    "post",
    `${apiEndpoints.deals}/${dealId}/companies/assign`,
    body,
  );

export const removeDealCompanyService = ({
  dealId,
  companyId,
}: RemoveDealCompanyRequestType): Promise<RemoveDealCompanyResponseType> =>
  handleRequest(
    "delete",
    `${apiEndpoints.deals}/${dealId}/companies/${companyId}`,
  );

export const updateDealContactRoleService = ({
  dealId,
  contactId,
  ...body
}: UpdateDealContactRoleRequestType): Promise<UpdateDealContactRoleResponseType> =>
  handleRequest(
    "put",
    `${apiEndpoints.deals}/${dealId}/contacts/${contactId}`,
    body,
  );

export const fetchDealNotesService = ({
  id,
  ...queryParams
}: DealNotesRequestParams): Promise<DealNotesListResponseType> =>
  handleRequest("get", `${apiEndpoints.deals}/${id}/notes`, queryParams);

export const fetchDealTasksService = ({
  id,
  ...queryParams
}: DealTasksRequestParams): Promise<DealTasksListResponseType> =>
  handleRequest("get", `${apiEndpoints.deals}/${id}/tasks`, queryParams);

export const dealSearchService = (
  parameter: DealSearchRequestType,
): Promise<DealSearchResponseType> =>
  handleRequest("get", apiEndpoints.dealSearch, parameter);
