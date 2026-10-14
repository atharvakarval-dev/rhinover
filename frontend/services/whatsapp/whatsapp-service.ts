import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";
import {
  IWhatsAppSettings,
  IWhatsAppMessage,
  SendWhatsAppMessagePayload,
  ListWhatsAppMessagesParams,
  ListWhatsAppMessagesResponse,
} from "./iwhatsapp-service";

export const fetchWhatsAppSettingsService = async (): Promise<IWhatsAppSettings> =>
  handleRequest("get", `${apiEndpoints.whatsapp}/settings`);

export const updateWhatsAppSettingsService = async (
  payload: Partial<IWhatsAppSettings>,
): Promise<IWhatsAppSettings> =>
  handleRequest("put", `${apiEndpoints.whatsapp}/settings`, payload);

export const sendWhatsAppMessageService = async (
  payload: SendWhatsAppMessagePayload,
): Promise<IWhatsAppMessage> =>
  handleRequest("post", `${apiEndpoints.whatsapp}/messages`, payload);

export const fetchWhatsAppMessagesService = async (
  params?: ListWhatsAppMessagesParams,
): Promise<ListWhatsAppMessagesResponse> =>
  handleRequest("get", `${apiEndpoints.whatsapp}/messages`, params);
