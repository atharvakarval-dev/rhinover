import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

export interface SlackStatus {
  configured: boolean;
  connected: boolean;
  teamId?: string | null;
  workspace?: string | null;
  defaultChannelId?: string | null;
  defaultChannelName?: string | null;
  notificationsEnabled: boolean;
  notifyOnDealWon: boolean;
  notifyOnDealLost: boolean;
  notifyOnLeadCreated: boolean;
  notifyOnMeetingScheduled: boolean;
}

export interface SlackChannelItem {
  id: number;
  channelId: string;
  name: string;
  isPrivate: boolean;
  isMember: boolean;
  memberCount: number;
}

export interface UpdateSlackConfigPayload {
  defaultChannelId?: string;
  defaultChannelName?: string;
  notificationsEnabled?: boolean;
  notifyOnDealWon?: boolean;
  notifyOnDealLost?: boolean;
  notifyOnLeadCreated?: boolean;
  notifyOnMeetingScheduled?: boolean;
}

export const slackService = {
  async getAuthUrl(): Promise<{ url: string }> {
    return handleRequest("get", apiEndpoints.slackAuthUrl);
  },

  async exchangeCode(code: string, redirectUri?: string): Promise<{ success: boolean; teamName: string }> {
    return handleRequest("post", apiEndpoints.slackExchange, { code, redirectUri });
  },

  async getStatus(): Promise<SlackStatus> {
    return handleRequest("get", apiEndpoints.slackStatus);
  },

  async getChannels(): Promise<SlackChannelItem[]> {
    return handleRequest("get", apiEndpoints.slackChannels);
  },

  async syncChannels(): Promise<SlackChannelItem[]> {
    return handleRequest("post", apiEndpoints.slackSyncChannels);
  },

  async joinChannel(channelId: string): Promise<{ success: boolean }> {
    return handleRequest("post", apiEndpoints.slackJoinChannel(channelId));
  },

  async updateConfig(payload: UpdateSlackConfigPayload): Promise<any> {
    return handleRequest("put", apiEndpoints.slackUpdateConfig, payload);
  },

  async sendTestMessage(): Promise<{ success: boolean; message: string }> {
    return handleRequest("post", apiEndpoints.slackTestMessage);
  },

  async disconnect(): Promise<{ success: boolean }> {
    return handleRequest("delete", apiEndpoints.slackDisconnect);
  },
};
