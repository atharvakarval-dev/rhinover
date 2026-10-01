import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import { DashboardStatsType, NurtureContactsResponseType, StaleDealsResponseType } from './idashboard-service';

export const fetchDashboardStatsService = (): Promise<DashboardStatsType> =>
  handleRequest('get', apiEndpoints.dashboardStats);

export const fetchNurtureContactsService = (): Promise<NurtureContactsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardNurtureContacts);

export const fetchStaleDealsService = (): Promise<StaleDealsResponseType> =>
  handleRequest('get', apiEndpoints.dashboardStaleDeals);
