import { apiEndpoints } from '@/constants/api-endpoints';
import handleRequest from '@/services/api-service';

export interface PlanPricing {
  rupees: string;
  paise: number;
  displayPrice: string;
  periodLabel: string;
  savingsBadge?: string;
}

export interface PlanLimits {
  maxUsers: number;
  maxPipelines: number;
  maxContacts: number;
  maxDeals: number;
}

export interface PlanConfig {
  key: 'FREE' | 'PRO' | 'GROWTH';
  name: string;
  tagline: string;
  badge?: string;
  popular?: boolean;
  pricing: {
    monthly: PlanPricing;
    yearly: PlanPricing;
  };
  limits: PlanLimits;
  featureHighlights: string[];
  features: Record<string, boolean>;
}

export interface SubscriptionData {
  id: number;
  organizationId: number;
  plan: 'FREE' | 'PRO' | 'GROWTH' | 'CUSTOM';
  billingCycle: 'MONTHLY' | 'YEARLY';
  status: 'ACTIVE' | 'EXPIRED' | 'TRIAL' | 'CANCELLED';
  amountRupees: string;
  maxUsers: number;
  maxPipelines: number;
  features: Record<string, boolean>;
  startDate: string | null;
  endDate: string | null;
  lastPaymentUtr: string | null;
  lastOrderId: string | null;
}

export interface CurrentSubscriptionResponse {
  subscription: SubscriptionData;
  planConfig: PlanConfig;
  usage: {
    users: { current: number; max: number };
    pipelines: { current: number; max: number };
  };
  isPro: boolean;
  isGrowth: boolean;
  isExpired: boolean;
  isGracePeriod: boolean;
  graceDaysRemaining: number;
  isHardLocked: boolean;
}

export interface CreatePaymentOrderRequest {
  plan: 'PRO' | 'GROWTH';
  billingCycle: 'MONTHLY' | 'YEARLY';
}

export interface CreatePaymentOrderResponse {
  orderId: string;
  plan: 'PRO' | 'GROWTH';
  planName: string;
  billingCycle: 'MONTHLY' | 'YEARLY';
  amountRupees: string;
  amountPaise: number;
  currency: string;
  upiUri: string;
  merchantVpa: string;
  merchantName: string;
  youpiPublicKey: string;
  youpiCheckoutUrl: string;
  orderStatus: 'PENDING' | 'SUCCESS';
}

export interface VerifyUtrRequest {
  orderId: string;
  utr: string;
}

export interface VerifyUtrResponse {
  success: boolean;
  message: string;
  orderId: string;
  utr: string;
  subscription: SubscriptionData;
}

export interface PaymentOrderRecord {
  id: number;
  orderId: string;
  plan: string;
  billingCycle: string;
  amountRupees: string;
  currency: string;
  status: 'PENDING' | 'SUCCESS' | 'FAILED' | 'EXPIRED';
  utr: string | null;
  paymentGateway: string;
  verifiedAt: string | null;
  createdAt: string;
}

export const getCurrentSubscriptionService = async (): Promise<CurrentSubscriptionResponse> => {
  return await handleRequest<CurrentSubscriptionResponse>('get', apiEndpoints.billingCurrent);
};

export const getBillingPlansService = async (): Promise<Record<string, PlanConfig>> => {
  return await handleRequest<Record<string, PlanConfig>>('get', apiEndpoints.billingPlans);
};

export const createPaymentOrderService = async (
  body: CreatePaymentOrderRequest,
): Promise<CreatePaymentOrderResponse> => {
  return await handleRequest<CreatePaymentOrderResponse, CreatePaymentOrderRequest>(
    'post',
    apiEndpoints.billingCreateOrder,
    body,
  );
};

export const checkOrderStatusService = async (
  orderId: string,
): Promise<{ orderId: string; status: string; utr?: string; subscription: CurrentSubscriptionResponse }> => {
  return await handleRequest<{ orderId: string; status: string; utr?: string; subscription: CurrentSubscriptionResponse }>(
    'get',
    `${apiEndpoints.billingCurrent.replace('/current', '')}/order/${orderId}`,
  );
};

export const verifyManualUtrService = async (
  body: VerifyUtrRequest,
): Promise<VerifyUtrResponse> => {
  return await handleRequest<VerifyUtrResponse, VerifyUtrRequest>(
    'post',
    apiEndpoints.billingVerifyUtr,
    body,
  );
};

export const getRecentOrdersService = async (): Promise<PaymentOrderRecord[]> => {
  return await handleRequest<PaymentOrderRecord[]>('get', apiEndpoints.billingOrders);
};

export const selectFreePlanService = async (): Promise<{ success: boolean; subscription: SubscriptionData }> => {
  return await handleRequest<{ success: boolean; subscription: SubscriptionData }>(
    'post',
    `${apiEndpoints.billingCurrent.replace('/current', '')}/select-free`,
  );
};

export const simulateExpiryService = async (
  mode: 'GRACE_DAY_1' | 'GRACE_DAY_2' | 'GRACE_DAY_3' | 'HARD_LOCK' | 'RESET_ACTIVE',
): Promise<CurrentSubscriptionResponse> => {
  return await handleRequest<CurrentSubscriptionResponse>(
    'post',
    `${apiEndpoints.billingCurrent.replace('/current', '')}/simulate-expiry`,
    { mode },
  );
};
