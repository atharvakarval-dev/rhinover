import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';
import {
  CreateFormPayload,
  FormItem,
  FormsListResponse,
  FormSubmissionsResponse,
  ListFormsQuery,
  UpdateFormPayload,
} from './iforms-service';

export const fetchFormsService = (
  params?: ListFormsQuery,
): Promise<FormsListResponse> =>
  handleRequest('get', apiEndpoints.forms, params);

export const fetchFormByIdService = (id: number): Promise<FormItem> =>
  handleRequest('get', apiEndpoints.formById(id));

export const createFormService = (
  payload: CreateFormPayload,
): Promise<FormItem> =>
  handleRequest('post', apiEndpoints.forms, payload);

export const updateFormService = (
  id: number,
  payload: UpdateFormPayload,
): Promise<FormItem> =>
  handleRequest('patch', apiEndpoints.formById(id), payload);

export const deleteFormService = (
  id: number,
): Promise<{ deleted: true; id: number }> =>
  handleRequest('delete', apiEndpoints.formById(id));

export const fetchFormSubmissionsService = (
  id: number,
  params?: { page?: number; limit?: number },
): Promise<FormSubmissionsResponse> =>
  handleRequest('get', apiEndpoints.formSubmissions(id), params);

export const fetchPublicFormService = (slug: string): Promise<FormItem> =>
  handleRequest('get', apiEndpoints.publicFormBySlug(slug));

export const submitPublicFormService = (
  slug: string,
  data: Record<string, any>,
): Promise<{ success: true; submissionId: number; leadId: number | null }> =>
  handleRequest('post', apiEndpoints.publicFormSubmit(slug), { data });
