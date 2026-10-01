import { Response } from '@/config/http-api/http-api.d';
import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import { OrganisationRegisterRequestType, OrganisationRegisterResponseType } from './iorganisation-service';

// This need to be removed
export interface CreateOrganizationRequest {
  name: string;
  phoneNumber?: string;
  website?: string;
  industry?: string;
  teamSize?: string;
}

export interface UpdateOrganizationRequest {
  name?: string;
  phoneNumber?: string;
  website?: string;
  industry?: string;
  teamSize?: string;
}

export interface OrganizationResponse {
  id: number;
  name: string;
  phoneNumber?: string;
  website?: string;
  industry?: string;
  teamSize?: string;
}

// This need to be removed
export type CreateOrganizationResponseType = Response<OrganizationResponse>;

export type UpdateOrganizationResponseType = Response<OrganizationResponse>;
export type SetDefaultOrganizationResponseType = Response<Record<string, unknown>>;

export const createOrganizationService = async (
  body: OrganisationRegisterRequestType
): Promise<OrganisationRegisterResponseType> =>
  await handleRequest<OrganisationRegisterResponseType, OrganisationRegisterRequestType>(
    'post',
    apiEndpoints.organisation,
    body
  );

export const updateOrganizationService = async (
  id: number,
  body: UpdateOrganizationRequest
): Promise<UpdateOrganizationResponseType> =>
  await handleRequest<UpdateOrganizationResponseType, UpdateOrganizationRequest>(
    'patch',
    `${apiEndpoints.organisation}/${id}`,
    body
  );

export const setDefaultOrganizationService = async (
  id: number
): Promise<SetDefaultOrganizationResponseType> =>
  await handleRequest<SetDefaultOrganizationResponseType, void>(
    'patch',
    `${apiEndpoints.organisation}/${id}/set-default`
  );
