import { Response } from '@/config/http-api/http-api.d';

export interface ActivityListRequestType {
  take: number;
  skip: number;
  filter: { trackableId: number; trackableType: 'Deal' };
}

export interface ActivityType {
  id: number;
  action: string;
  message?: string;
  createdAt: string;
  owner?: { id: number; firstName: string; lastName: string };
}

export type ActivityListResponseType = Response<{
  activities: ActivityType[];
  total: number;
}>;
