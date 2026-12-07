import { apiEndpoints } from '@/constants/api-endpoints';
import { api } from '@/config/http-api/http-api';
import handleRequest from '@/services/api-service';

export interface AdminOverviewResponse {
  users: {
    total: number;
    verified: number;
    unverified: number;
    active: number;
    inactive: number;
    signupsLast7Days: number;
    signupsLast30Days: number;
  };
  organizations: {
    total: number;
  };
  subscriptions: {
    total: number;
    paidActive: number;
    expiringSoon: number;
    byPlan: Record<string, number>;
    byStatus: Record<string, number>;
  };
  financials: {
    totalRevenueRupees: string;
    totalOrders: number;
    successfulOrders: number;
    pendingOrders: number;
  };
}

export interface AdminUserOrganization {
  id: number;
  name: string;
  industry: string | null;
  teamSize: string | null;
  role: string;
  isDefault: boolean;
  subscription: {
    plan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
    status: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';
    billingCycle: 'MONTHLY' | 'YEARLY';
    amountRupees: string;
    startDate: string | null;
    endDate: string | null;
    maxUsers: number;
    maxPipelines: number;
  };
}

export interface AdminUserItem {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  countryCode: string;
  mobileNumber: string | null;
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  primaryOrganization: string;
  primaryPlan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
  primaryStatus: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';
  organizations: AdminUserOrganization[];
}

export interface AdminUsersResponse {
  users: AdminUserItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminOrgItem {
  id: number;
  name: string;
  phoneNumber: string | null;
  website: string | null;
  industry: string | null;
  teamSize: string | null;
  createdAt: string;
  membersCount: number;
  pipelinesCount: number;
  owner: {
    id: number;
    name: string;
    email: string;
    mobileNumber: string | null;
  } | null;
  subscription: {
    id: number;
    plan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
    status: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';
    billingCycle: 'MONTHLY' | 'YEARLY';
    amountRupees: string;
    startDate: string | null;
    endDate: string | null;
    maxUsers: number;
    maxPipelines: number;
    lastPaymentUtr: string | null;
    lastOrderId: string | null;
  };
}

export interface AdminOrgsResponse {
  organizations: AdminOrgItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminPaymentItem {
  id: number;
  orderId: string;
  organizationId: number;
  organizationName: string;
  userId: number | null;
  userName: string;
  userEmail: string | null;
  plan: 'PRO' | 'GROWTH';
  billingCycle: 'MONTHLY' | 'YEARLY';
  amountRupees: string;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
  utr: string | null;
  paymentGateway: string;
  verifiedAt: string | null;
  createdAt: string;
}

export interface AdminPaymentsResponse {
  orders: AdminPaymentItem[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminQueryParams {
  search?: string;
  plan?: string;
  status?: string;
  isVerified?: string;
  isActive?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface UpdateSubscriptionPayload {
  plan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
  status?: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';
  billingCycle?: 'MONTHLY' | 'YEARLY';
  amountRupees?: string;
  endDate?: string;
  maxUsers?: number;
  maxPipelines?: number;
}

export const getAdminOverviewService = async (): Promise<AdminOverviewResponse> => {
  return await handleRequest<AdminOverviewResponse>('get', apiEndpoints.adminOverview);
};

export const getAdminUsersService = async (
  params?: AdminQueryParams,
): Promise<AdminUsersResponse> => {
  return await handleRequest<AdminUsersResponse, AdminQueryParams>(
    'get',
    apiEndpoints.adminUsers,
    params,
  );
};

export const getAdminOrganizationsService = async (
  params?: AdminQueryParams,
): Promise<AdminOrgsResponse> => {
  return await handleRequest<AdminOrgsResponse, AdminQueryParams>(
    'get',
    apiEndpoints.adminOrganizations,
    params,
  );
};

export const getAdminPaymentsService = async (
  params?: AdminQueryParams,
): Promise<AdminPaymentsResponse> => {
  return await handleRequest<AdminPaymentsResponse, AdminQueryParams>(
    'get',
    apiEndpoints.adminPayments,
    params,
  );
};

export const toggleUserActiveService = async (
  userId: number,
): Promise<{ message: string; isActive: boolean }> => {
  return await handleRequest<{ message: string; isActive: boolean }>(
    'put',
    apiEndpoints.adminToggleActive(userId),
  );
};

export const verifyUserEmailService = async (
  userId: number,
): Promise<{ message: string; isVerified: boolean; isActive: boolean }> => {
  return await handleRequest<{ message: string; isVerified: boolean; isActive: boolean }>(
    'put',
    apiEndpoints.adminVerifyEmail(userId),
  );
};

export const updateOrganizationSubscriptionService = async (
  orgId: number,
  payload: UpdateSubscriptionPayload,
): Promise<{ message: string; subscription: any }> => {
  return await handleRequest<{ message: string; subscription: any }, UpdateSubscriptionPayload>(
    'put',
    apiEndpoints.adminUpdateSubscription(orgId),
    payload,
  );
};

export const verifyPaymentOrderService = async (
  orderId: string,
): Promise<{ message: string; order: any; subscription: any }> => {
  return await handleRequest<{ message: string; order: any; subscription: any }>(
    'put',
    apiEndpoints.adminVerifyPayment(orderId),
  );
};

export const checkAdminAccessService = async (): Promise<{ canAccessAdmin: boolean }> => {
  const response = await api.get<{ canAccessAdmin: boolean }>(apiEndpoints.adminCheckAccess);
  return response.data;
};
