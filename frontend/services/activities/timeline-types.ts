import type { Response } from "@/config/http-api/http-api.d";

export type TimelineRecordType = "Contact" | "Company" | "Deal";
export type TimelineKind = "activity" | "email" | "note" | "task";

export interface TimelineRequest {
  trackableType: TimelineRecordType;
  trackableId: number;
  take?: number;
  cursor?: string;
  types?: string;
}

export interface TimelineItem {
  id: string;
  kind: TimelineKind;
  occurredAt: string;
  title: string;
  description?: string;
  actor?: { id: number; firstName: string; lastName: string } | null;
  metadata?: Record<string, unknown>;
}

export type TimelineResponse = Response<{
  items: TimelineItem[];
  nextCursor: string | null;
}>;

export interface InteractionRequest {
  trackableType: TimelineRecordType;
  trackableId: number;
  type: "Call" | "Meeting";
  subject: string;
  outcome: string;
  durationSeconds: number;
  recordingUrl?: string;
  notes?: string;
}

export type InteractionResponse = Response<Record<string, unknown>>;

export interface ActivityFollowRequest {
  trackableType: TimelineRecordType;
  trackableId: number;
}

export type ActivityFollowResponse = Response<{ isFollowing: boolean }>;
