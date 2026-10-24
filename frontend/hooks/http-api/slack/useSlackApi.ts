import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  slackService,
  SlackStatus,
  SlackChannelItem,
  UpdateSlackConfigPayload,
} from "@/services/slack/slack-service";

export const SLACK_QUERY_KEY = ["slack", "status"];
export const SLACK_CHANNELS_KEY = ["slack", "channels"];

export const useSlackStatusQuery = () => {
  return useQuery<SlackStatus>({
    queryKey: SLACK_QUERY_KEY,
    queryFn: () => slackService.getStatus(),
  });
};

export const useSlackChannelsQuery = () => {
  return useQuery<SlackChannelItem[]>({
    queryKey: SLACK_CHANNELS_KEY,
    queryFn: () => slackService.getChannels(),
  });
};

export const useConnectSlackMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      // In local/demo mode or redirect mode:
      // Try to exchange mock code or trigger OAuth
      return slackService.exchangeCode("mock_code_demo");
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: SLACK_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SLACK_CHANNELS_KEY });
      toast.success(`Connected to Slack: ${data.teamName}`);
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to connect Slack");
    },
  });
};

export const useSyncSlackChannelsMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => slackService.syncChannels(),
    onSuccess: (channels) => {
      queryClient.invalidateQueries({ queryKey: SLACK_CHANNELS_KEY });
      toast.success(`Synced ${channels.length} Slack channels`);
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to sync Slack channels");
    },
  });
};

export const useUpdateSlackConfigMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: UpdateSlackConfigPayload) =>
      slackService.updateConfig(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SLACK_QUERY_KEY });
      toast.success("Slack notification settings updated");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to update Slack settings");
    },
  });
};

export const useSendSlackTestMessageMutation = () => {
  return useMutation({
    mutationFn: () => slackService.sendTestMessage(),
    onSuccess: (res) => {
      if (res.success) {
        toast.success("Test message sent to Slack!");
      } else {
        toast.error("Could not send test message. Check channel permissions.");
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to send test message");
    },
  });
};

export const useDisconnectSlackMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => slackService.disconnect(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SLACK_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: SLACK_CHANNELS_KEY });
      toast.success("Slack workspace disconnected");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to disconnect Slack");
    },
  });
};
