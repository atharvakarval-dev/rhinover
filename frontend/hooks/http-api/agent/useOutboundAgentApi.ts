import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  fetchOutboundCampaignsService,
  createOutboundCampaignService,
  fetchOutboundCampaignDetailService,
  addOutboundProspectsService,
  profileOutboundProspectsService,
  generateOutboundSequencesService,
  fetchOutboundOutboxService,
  approveOutboundDraftService,
  rejectOutboundDraftService,
  approveAllOutboundDraftsService,
  sendDueOutboundDraftsService,
} from "@/services/agent/agent-service";
import {
  CreateOutboundCampaignPayload,
  AddOutboundProspectsPayload,
} from "@/services/agent/iagent-service";
import { toast } from "sonner";

export const useOutboundAgentApi = (campaignId?: number | string) => {
  const queryClient = useQueryClient();

  const campaignsQuery = useQuery({
    queryKey: ["outbound-campaigns"],
    queryFn: fetchOutboundCampaignsService,
  });

  const campaignDetailQuery = useQuery({
    queryKey: ["outbound-campaign", campaignId],
    queryFn: () => fetchOutboundCampaignDetailService(campaignId!),
    enabled: !!campaignId,
  });

  const outboxQuery = useQuery({
    queryKey: ["outbound-outbox", campaignId],
    queryFn: () => fetchOutboundOutboxService(campaignId),
    refetchInterval: 15000,
  });

  const createCampaign = useMutation({
    mutationFn: (payload: CreateOutboundCampaignPayload) =>
      createOutboundCampaignService(payload),
    onSuccess: () => {
      toast.success("Outbound campaign launched successfully");
      queryClient.invalidateQueries({ queryKey: ["outbound-campaigns"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to create campaign");
    },
  });

  const addProspects = useMutation({
    mutationFn: (payload: AddOutboundProspectsPayload) =>
      addOutboundProspectsService(campaignId!, payload),
    onSuccess: (data: any) => {
      toast.success(`Added ${data.addedCount || "new"} prospects to campaign`);
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["outbound-campaigns"] });
    },
  });

  const profileProspects = useMutation({
    mutationFn: () => profileOutboundProspectsService(campaignId!),
    onSuccess: (data: any) => {
      toast.success(`Profiled ${data.profiledCount} prospects (tech stack & ad signals observed)`);
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign", campaignId] });
    },
  });

  const generateSequences = useMutation({
    mutationFn: () => generateOutboundSequencesService(campaignId!),
    onSuccess: (data: any) => {
      toast.success(data.message || "Generated AI cold email sequences");
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign", campaignId] });
      queryClient.invalidateQueries({ queryKey: ["outbound-outbox"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || err?.message || "Failed to generate sequences");
    },
  });

  const approveDraft = useMutation({
    mutationFn: (draftId: number) => approveOutboundDraftService(draftId),
    onSuccess: () => {
      toast.success("Draft approved for dispatch");
      queryClient.invalidateQueries({ queryKey: ["outbound-outbox"] });
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign"] });
    },
  });

  const rejectDraft = useMutation({
    mutationFn: (draftId: number) => rejectOutboundDraftService(draftId),
    onSuccess: () => {
      toast.success("Draft rejected");
      queryClient.invalidateQueries({ queryKey: ["outbound-outbox"] });
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign"] });
    },
  });

  const approveAllDrafts = useMutation({
    mutationFn: () => approveAllOutboundDraftsService(campaignId),
    onSuccess: () => {
      toast.success("All pending drafts approved for sending");
      queryClient.invalidateQueries({ queryKey: ["outbound-outbox"] });
      queryClient.invalidateQueries({ queryKey: ["outbound-campaign"] });
    },
  });

  const sendDueDrafts = useMutation({
    mutationFn: sendDueOutboundDraftsService,
    onSuccess: (data: any) => {
      toast.success(data.message || "Dispatched outbound emails");
      queryClient.invalidateQueries({ queryKey: ["outbound-outbox"] });
      queryClient.invalidateQueries({ queryKey: ["outbound-campaigns"] });
    },
  });

  return {
    campaigns: campaignsQuery.data || [],
    isLoadingCampaigns: campaignsQuery.isLoading,
    campaignDetail: campaignDetailQuery.data,
    isLoadingDetail: campaignDetailQuery.isLoading,
    outbox: outboxQuery.data || [],
    isOutboxLoading: outboxQuery.isLoading,
    createCampaign: createCampaign.mutate,
    isCreatingCampaign: createCampaign.isPending,
    addProspects: addProspects.mutate,
    isAddingProspects: addProspects.isPending,
    profileProspects: profileProspects.mutate,
    isProfiling: profileProspects.isPending,
    generateSequences: generateSequences.mutate,
    isGenerating: generateSequences.isPending,
    approveDraft: approveDraft.mutate,
    rejectDraft: rejectDraft.mutate,
    approveAllDrafts: approveAllDrafts.mutate,
    isApprovingAll: approveAllDrafts.isPending,
    sendDueDrafts: sendDueDrafts.mutate,
    isSendingDue: sendDueDrafts.isPending,
  };
};
