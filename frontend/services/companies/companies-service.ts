import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

import {
  CompaniesListRequestType,
  CompaniesListResponseType,
  CreateCompanyRequestType,
  CreateCompanyResponseType,
  CompanyDetailRequestType,
  UpdateCompanyRequestType,
  UpdateCompanyResponseType,
  CompanyDetailType,
  CompaniesSearchResponseType,
  CompaniesSearchRequestType,
} from "./icompanies-service";

export const companiesListService = async (
  parameter: CompaniesListRequestType,
): Promise<CompaniesListResponseType> =>
  handleRequest("get", apiEndpoints.companies, parameter);

export const companiesSearchService = async (
  parameter: CompaniesSearchRequestType,
): Promise<CompaniesSearchResponseType> =>
  handleRequest("get", apiEndpoints.companiesSearch, parameter);

export const createCompanyService = (
  parameter: CreateCompanyRequestType,
): Promise<CreateCompanyResponseType> =>
  handleRequest("post", apiEndpoints.companies, parameter);

export const updateCompanyService = ({
  id,
  ...parameter
}: UpdateCompanyRequestType): Promise<UpdateCompanyResponseType> =>
  handleRequest("put", `${apiEndpoints.companies}/${id}`, parameter);

export const archiveCompanyService = (
  id: number,
): Promise<{ message: string }> =>
  handleRequest("delete", `${apiEndpoints.companies}/${id}`);

export const fetchCompanyeDetailService = (
  parameter: CompanyDetailRequestType,
): Promise<CompanyDetailType> =>
  handleRequest("get", `${apiEndpoints.companies}/${parameter.id}`);

export const fetchCompanyRollupsService = (id: string | number): Promise<any> =>
  handleRequest("get", `${apiEndpoints.companies}/${id}/rollups`);
