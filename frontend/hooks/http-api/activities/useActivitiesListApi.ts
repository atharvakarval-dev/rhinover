import { useQuery } from '@tanstack/react-query';

import { activitiesListService } from '@/services/activities/activities-service';
import { ActivityListRequestType } from '@/services/activities/iactivities-service';

export const useActivitiesListApi = (params: ActivityListRequestType) =>
  useQuery({
    queryKey: ['activities', params],
    queryFn: () => activitiesListService(params),
    enabled: params.filter.trackableId > 0,
  });
