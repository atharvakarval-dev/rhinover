import { refreshCrm } from "../refresh-crm";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchCurrencySettingsService,
  setReportingCurrencyService,
  setManualRateService,
  removeManualRateService,
  refreshRatesService,
  CurrencySettingsData,
} from "@/services/currency/currency-service";

export const CURRENCY_SETTINGS_QUERY_KEY = ["currency", "settings"];

export const useCurrencySettingsQuery = () => {
  return useQuery<CurrencySettingsData>({
    queryKey: CURRENCY_SETTINGS_QUERY_KEY,
    queryFn: fetchCurrencySettingsService,
  });
};

export const useSetReportingCurrencyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => setReportingCurrencyService(code),
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENCY_SETTINGS_QUERY_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      void refreshCrm(queryClient);
      toast.success(`Reporting currency updated to ${data.reportingCurrency}. All deals recalculated.`);
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update reporting currency.");
    },
  });
};

export const useSetManualRateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ code, rate }: { code: string; rate: number }) =>
      setManualRateService(code, rate),
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENCY_SETTINGS_QUERY_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      toast.success("Manual exchange rate saved.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to save manual exchange rate.");
    },
  });
};

export const useRemoveManualRateMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (code: string) => removeManualRateService(code),
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENCY_SETTINGS_QUERY_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      toast.success("Manual rate removed. Defaulted back to market feed.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to remove manual rate.");
    },
  });
};

export const useRefreshRatesMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: refreshRatesService,
    onSuccess: (data) => {
      queryClient.setQueryData(CURRENCY_SETTINGS_QUERY_KEY, data);
      queryClient.invalidateQueries({ queryKey: ["deals"] });
      toast.success("Exchange rates refreshed successfully from market feed.");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to refresh exchange rates.");
    },
  });
};
