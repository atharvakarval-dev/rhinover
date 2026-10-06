import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

export type NurtureStatus = 'ACTIVE' | 'SNOOZED' | 'IN_PROGRESS' | 'WAITING' | 'COMPLETED' | 'CONVERTED' | 'UNQUALIFIED' | 'EXITED';
export type NurturePriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface NurtureEnrollment {
  id: number;
  contactId?: number;
  companyId?: number;
  dealId?: number;
  ownerId?: number;
  status: NurtureStatus;
  reason?: string;
  priority: NurturePriority;
  score: number;
  nextNurtureAt?: string;
  lastActivityAt?: string;
  snoozedUntil?: string;
  contact?: { id: number; firstName: string; lastName: string; email: string; contactNumber?: string };
  company?: { id: number; name: string };
  deal?: { id: number; name: string; amount: number };
  owner?: { id: number; firstName: string; lastName: string };
}

export interface NurtureListResponse {
  items: NurtureEnrollment[];
  total: number;
}

export const fetchNurtureDueService = (params?: any): Promise<NurtureListResponse> =>
  handleRequest('get', `${apiEndpoints.nurture}/due`, { params });

export const fetchNurtureUpcomingService = (params?: any): Promise<NurtureListResponse> =>
  handleRequest('get', `${apiEndpoints.nurture}/upcoming`, { params });

export const fetchNurtureSnoozedService = (params?: any): Promise<NurtureListResponse> =>
  handleRequest('get', `${apiEndpoints.nurture}/snoozed`, { params });

export const fetchAllNurtureService = (params?: any): Promise<NurtureListResponse> =>
  handleRequest('get', apiEndpoints.nurture, { params });

export const completeNurtureService = (id: number): Promise<any> =>
  handleRequest('post', `${apiEndpoints.nurture}/${id}/complete`);

export const snoozeNurtureService = (id: number, until: string): Promise<any> =>
  handleRequest('post', `${apiEndpoints.nurture}/${id}/snooze`, { data: { until } });

export const exitNurtureService = (id: number, reason: string): Promise<any> =>
  handleRequest('post', `${apiEndpoints.nurture}/${id}/exit`, { data: { reason } });

export const createNurtureService = (data: any): Promise<any> =>
  handleRequest('post', apiEndpoints.nurture, { data });
