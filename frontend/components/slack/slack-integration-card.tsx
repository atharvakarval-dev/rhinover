"use client";

import React, { useState } from "react";
import {
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Send,
  Unlink,
  Hash,
  Lock,
  Loader2,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import {
  useSlackStatusQuery,
  useSlackChannelsQuery,
  useConnectSlackMutation,
  useSyncSlackChannelsMutation,
  useUpdateSlackConfigMutation,
  useSendSlackTestMessageMutation,
  useDisconnectSlackMutation,
} from "@/hooks/http-api/slack/useSlackApi";

export function SlackIntegrationCard() {
  const { data: status, isLoading: isLoadingStatus } = useSlackStatusQuery();
  const { data: channels, isLoading: isLoadingChannels } = useSlackChannelsQuery();

  const connectMutation = useConnectSlackMutation();
  const syncChannelsMutation = useSyncSlackChannelsMutation();
  const updateConfigMutation = useUpdateSlackConfigMutation();
  const testMessageMutation = useSendSlackTestMessageMutation();
  const disconnectMutation = useDisconnectSlackMutation();

  const isConnected = status?.connected ?? false;

  const handleChannelSelect = (channelId: string) => {
    const selected = channels?.find((c) => c.channelId === channelId);
    updateConfigMutation.mutate({
      defaultChannelId: channelId,
      defaultChannelName: selected?.name || channelId,
    });
  };

  const handleToggle = (key: string, value: boolean) => {
    updateConfigMutation.mutate({
      [key]: value,
    });
  };

  return (
    <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
        <div className="flex items-center gap-3.5">
          <div className="flex size-11 items-center justify-center rounded-lg bg-[#4A154B]/5 border border-[#4A154B]/20 text-[#4A154B] shrink-0">
            {/* Slack SVG Logo */}
            <svg
              className="size-6"
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M5.042 15.165a2.528 2.528 0 0 1-2.52-2.523 2.52 2.52 0 0 1 2.52-2.52h2.52v2.52c0 1.394-1.126 2.523-2.52 2.523zM6.313 15.165a2.52 2.52 0 0 1 2.52-2.523 2.52 2.52 0 0 1 2.52 2.523v6.312A2.52 2.52 0 0 1 8.833 24a2.528 2.528 0 0 1-2.52-2.523v-6.312z"
                fill="#E01E5A"
              />
              <path
                d="M8.833 5.042a2.528 2.528 0 0 1-2.52-2.52A2.52 2.52 0 0 1 8.833 0a2.52 2.52 0 0 1 2.52 2.522v2.52h-2.52zM8.833 6.313a2.52 2.52 0 0 1 2.52 2.52 2.52 2.52 0 0 1-2.52 2.52H2.52A2.528 2.528 0 0 1 0 8.833a2.52 2.52 0 0 1 2.52-2.52h6.313z"
                fill="#36C5F0"
              />
              <path
                d="M18.958 8.833a2.528 2.528 0 0 1 2.522 2.52 2.52 2.52 0 0 1-2.522 2.52h-2.52v-2.52c0-1.395 1.126-2.52 2.52-2.52zM17.688 8.833a2.52 2.52 0 0 1-2.523 2.52 2.52 2.52 0 0 1-2.52-2.52V2.52A2.52 2.52 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.523v6.31z"
                fill="#2EB67D"
              />
              <path
                d="M15.165 18.958a2.528 2.528 0 0 1 2.523 2.522 2.52 2.52 0 0 1-2.523 2.52h-2.52v-2.52c0-1.394 1.127-2.522 2.52-2.522zM15.165 17.688a2.52 2.52 0 0 1-2.523-2.52 2.52 2.52 0 0 1 2.523-2.523h6.312A2.52 2.52 0 0 1 24 15.165a2.528 2.528 0 0 1-2.523 2.523h-6.312z"
                fill="#ECB22E"
              />
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-spruce-900">
                Slack Workspace Integration
              </h2>
              {isConnected ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Connected to {status?.workspace || "Slack"}
                </span>
              ) : (
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-charcoal-mist text-spruce-700 border border-charcoal-200">
                  Not Connected
                </span>
              )}
            </div>
            <p className="text-xs text-spruce-600 font-normal mt-0.5">
              Broadcast automated notifications into your team channels when deals close, high-priority leads arrive, and meetings are booked.
            </p>
          </div>
        </div>

        {isConnected ? (
          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="outline"
              size="sm"
              disabled={testMessageMutation.isPending}
              className="h-8 rounded-[6px] text-xs border border-charcoal-200 hover:border-spruce-700/40 text-spruce-900 gap-1.5"
              onClick={() => testMessageMutation.mutate()}
            >
              {testMessageMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5 text-spruce-700" />
              )}
              Send Test Alert
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={disconnectMutation.isPending}
              className="h-8 rounded-[6px] text-xs border border-destructive/20 text-destructive hover:bg-destructive/10 gap-1.5"
              onClick={() => disconnectMutation.mutate()}
            >
              {disconnectMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Unlink className="size-3.5" />
              )}
              Disconnect
            </Button>
          </div>
        ) : (
          <Button
            size="sm"
            disabled={connectMutation.isPending}
            className="h-9 px-4 rounded-full bg-[#4A154B] hover:bg-[#3d113e] text-pure-white font-medium shadow-sm gap-2 shrink-0"
            onClick={() => connectMutation.mutate()}
          >
            {connectMutation.isPending ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <MessageSquare className="size-4" />
            )}
            Connect with Slack
          </Button>
        )}
      </div>

      {/* Connected Configuration Controls */}
      {isConnected && (
        <div className="space-y-6 pt-2">
          {/* Default Notification Channel */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-charcoal-50/60 border border-charcoal-200/60">
            <div>
              <label className="text-xs font-semibold text-spruce-900 block">
                Default Notification Channel
              </label>
              <p className="text-[11.5px] text-spruce-600 mt-0.5">
                Channel where CRM alerts and milestone summaries will be delivered.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Select
                value={status?.defaultChannelId || ""}
                onValueChange={handleChannelSelect}
              >
                <SelectTrigger className="w-56 h-8 text-xs bg-pure-white border-charcoal-200">
                  <SelectValue placeholder="Select a channel" />
                </SelectTrigger>
                <SelectContent>
                  {channels && channels.length > 0 ? (
                    channels.map((ch) => (
                      <SelectItem key={ch.channelId} value={ch.channelId}>
                        <div className="flex items-center gap-1.5 text-xs">
                          {ch.isPrivate ? (
                            <Lock className="size-3 text-muted-foreground" />
                          ) : (
                            <Hash className="size-3 text-muted-foreground" />
                          )}
                          <span>{ch.name}</span>
                          <span className="text-[10px] text-muted-foreground ml-1">
                            ({ch.memberCount} members)
                          </span>
                        </div>
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No channels synced yet
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-xs"
                disabled={syncChannelsMutation.isPending}
                onClick={() => syncChannelsMutation.mutate()}
                title="Sync Channels from Slack"
              >
                <RefreshCw
                  className={cn(
                    "size-3.5 text-spruce-700",
                    syncChannelsMutation.isPending && "animate-spin",
                  )}
                />
              </Button>
            </div>
          </div>

          {/* Event Trigger Toggles */}
          <div>
            <h3 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
              Automated Notification Events
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="flex items-center justify-between p-3.5 rounded-lg border border-charcoal-100 bg-pure-white hover:border-spruce-200 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-spruce-900 flex items-center gap-1.5">
                    🏆 Deal Won Celebrations
                  </span>
                  <p className="text-[11px] text-spruce-600">
                    Post deal amount, client name, and rep details when stage changes to Won.
                  </p>
                </div>
                <Switch
                  checked={status?.notifyOnDealWon ?? true}
                  onCheckedChange={(val) => handleToggle("notifyOnDealWon", val)}
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-lg border border-charcoal-100 bg-pure-white hover:border-spruce-200 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-spruce-900 flex items-center gap-1.5">
                    🎯 New High-Score Leads
                  </span>
                  <p className="text-[11px] text-spruce-600">
                    Notify channel when a qualified or high-scoring inbound lead is captured.
                  </p>
                </div>
                <Switch
                  checked={status?.notifyOnLeadCreated ?? true}
                  onCheckedChange={(val) => handleToggle("notifyOnLeadCreated", val)}
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-lg border border-charcoal-100 bg-pure-white hover:border-spruce-200 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-spruce-900 flex items-center gap-1.5">
                    📅 Meeting Scheduled
                  </span>
                  <p className="text-[11px] text-spruce-600">
                    Alert team when Google Calendar or Microsoft Graph meetings are booked.
                  </p>
                </div>
                <Switch
                  checked={status?.notifyOnMeetingScheduled ?? true}
                  onCheckedChange={(val) => handleToggle("notifyOnMeetingScheduled", val)}
                />
              </div>

              <div className="flex items-center justify-between p-3.5 rounded-lg border border-charcoal-100 bg-pure-white hover:border-spruce-200 transition-colors">
                <div className="space-y-0.5">
                  <span className="text-xs font-medium text-spruce-900 flex items-center gap-1.5">
                    ❌ Deal Lost Post-Mortem
                  </span>
                  <p className="text-[11px] text-spruce-600">
                    Share loss reason and notes for revenue team retrospective.
                  </p>
                </div>
                <Switch
                  checked={status?.notifyOnDealLost ?? false}
                  onCheckedChange={(val) => handleToggle("notifyOnDealLost", val)}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
