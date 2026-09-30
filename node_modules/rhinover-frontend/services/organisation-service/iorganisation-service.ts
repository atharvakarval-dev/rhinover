import { Response } from '@/config/http-api/http-api.d';


export interface OrganisationRegisterRequestType {
  name: string;
  phoneNumber?: string;
  website?: string;
  industry?: string;
  teamSize?: string;
}

export type OrganisationRegisterResponseType = Response<{
  token: string;
  message: string;
}>;
