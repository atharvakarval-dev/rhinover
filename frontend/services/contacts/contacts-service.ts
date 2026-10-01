import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  DealNotesListResponseType,
  DealNotesRequestParams,
  DealTasksListResponseType,
  DealTasksRequestParams,
} from "@/services/deals/ideals-service";

import {
  CreateContactRequestType,
  CreateContactResponseType,
  UpdateContactRequestType,
  UpdateContactResponseType,
  ContactDetailRequestType,
  ContactDetailType,
  ContactsListRequestType,
  ContactsListResponseType,
  ContactsSearchResponseType,
  ContactsSearchRequestType,
} from "./icontacts-service";

export const contactsListService = async (
  parameter: ContactsListRequestType,
): Promise<ContactsListResponseType> =>
  handleRequest("get", apiEndpoints.contacts, parameter);

export const contactsSearchService = (
  parameter: ContactsSearchRequestType,
): Promise<ContactsSearchResponseType> =>
  handleRequest("get", apiEndpoints.contactsSearch, parameter);

export const createContactService = (
  parameter: CreateContactRequestType,
): Promise<CreateContactResponseType> =>
  handleRequest("post", apiEndpoints.contacts, parameter);

export const updateContactService = ({
  id,
  ...parameter
}: UpdateContactRequestType): Promise<UpdateContactResponseType> =>
  handleRequest("put", `${apiEndpoints.contacts}/${id}`, parameter);

export const archiveContactService = (
  id: number,
): Promise<{ message: string }> =>
  handleRequest("delete", `${apiEndpoints.contacts}/${id}`);

export const fetchContactDetailService = (
  parameter: ContactDetailRequestType,
): Promise<ContactDetailType> =>
  handleRequest("get", `${apiEndpoints.contacts}/${parameter.id}`);

export const fetchContactNotesService = ({
  id,
  ...queryParams
}: DealNotesRequestParams): Promise<DealNotesListResponseType> =>
  handleRequest("get", `${apiEndpoints.contacts}/${id}/notes`, queryParams);

export const fetchContactTasksService = ({
  id,
  ...queryParams
}: DealTasksRequestParams): Promise<DealTasksListResponseType> =>
  handleRequest("get", `${apiEndpoints.contacts}/${id}/tasks`, queryParams);
