import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  enrichmentService,
  EnrichmentQueue,
} from "@/services/enrichment/enrichment-service";

export const ENRICHMENT_QUERY_KEY = ["enrichment", "queue"];

export const useEnrichmentQueueQuery = (limit: number = 20) => {
  return useQuery<EnrichmentQueue>({
    queryKey: [...ENRICHMENT_QUERY_KEY, limit],
    queryFn: () => enrichmentService.getQueue(limit),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
    refetchInterval: (query) => {
      const data = query.state.data;
      return (data?.total ?? 0) > 0 ? 15_000 : 120_000;
    },
  });
};

export const useEnrichCompanyMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (companyId: number | string) =>
      enrichmentService.enrichCompany(companyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ENRICHMENT_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["company"] });
      toast.success("Company enriched successfully");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to enrich company");
    },
  });
};

export const useEnrichContactMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contactId: number | string) =>
      enrichmentService.enrichContact(contactId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ENRICHMENT_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      queryClient.invalidateQueries({ queryKey: ["contact"] });
      toast.success("Contact enriched successfully");
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to enrich contact");
    },
  });
};

export const useRunPendingEnrichmentMutation = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => enrichmentService.runPending(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ENRICHMENT_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ["companies"] });
      queryClient.invalidateQueries({ queryKey: ["contacts"] });
      toast.success(
        `Enrichment run complete: ${res.processedCompanies} companies, ${res.processedContacts} contacts processed`,
      );
    },
    onError: (err: any) => {
      toast.error(err?.message || "Failed to run enrichment");
    },
  });
};
