import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

import {
  ActivityListRequestType,
  ActivityListResponseType,
} from './iactivities-service';

export const activitiesListService = (
  params: ActivityListRequestType,
): Promise<ActivityListResponseType> =>
  handleRequest<ActivityListResponseType, ActivityListRequestType>(
    'get',
    apiEndpoints.activities,
    params,
  );
