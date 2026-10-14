import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchWhatsAppSettingsService,
  updateWhatsAppSettingsService,
  sendWhatsAppMessageService,
  fetchWhatsAppMessagesService,
} from "@/services/whatsapp/whatsapp-service";
import {
  IWhatsAppSettings,
  IWhatsAppMessage,
  SendWhatsAppMessagePayload,
  ListWhatsAppMessagesParams,
  ListWhatsAppMessagesResponse,
} from "@/services/whatsapp/iwhatsapp-service";

export const WHATSAPP_KEYS = {
  settings: ["whatsapp", "settings"] as const,
  messages: (params?: ListWhatsAppMessagesParams) => ["whatsapp", "messages", params] as const,
};

export const useWhatsAppSettingsApi = () => {
  return useQuery<IWhatsAppSettings, Error>({
    queryKey: WHATSAPP_KEYS.settings,
    queryFn: fetchWhatsAppSettingsService,
    staleTime: 60 * 1000,
  });
};

export const useWhatsAppUpdateSettingsApi = (onSuccess?: (data: IWhatsAppSettings) => void) => {
  const queryClient = useQueryClient();
  return useMutation<IWhatsAppSettings, Error, Partial<IWhatsAppSettings>>({
    mutationFn: updateWhatsAppSettingsService,
    onSuccess: (data) => {
      queryClient.setQueryData(WHATSAPP_KEYS.settings, data);
      onSuccess?.(data);
    },
  });
};

export const useWhatsAppMessagesApi = (params?: ListWhatsAppMessagesParams) => {
  return useQuery<ListWhatsAppMessagesResponse, Error>({
    queryKey: WHATSAPP_KEYS.messages(params),
    queryFn: () => fetchWhatsAppMessagesService(params),
    refetchInterval: 8000, // Poll every 8s for live incoming WhatsApp replies
  });
};

export const useSendWhatsAppMessageApi = (onSuccess?: (data: IWhatsAppMessage) => void) => {
  const queryClient = useQueryClient();
  return useMutation<IWhatsAppMessage, Error, SendWhatsAppMessagePayload>({
    mutationFn: sendWhatsAppMessageService,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["whatsapp", "messages"] });
      queryClient.invalidateQueries({ queryKey: ["activities"] });
      onSuccess?.(data);
    },
  });
};
