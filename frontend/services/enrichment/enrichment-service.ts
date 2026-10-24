import { apiEndpoints } from "@/constants/api-endpoints";
import handleRequest from "@/services/api-service";

export type EnrichmentQueueSubject =
  | {
      kind: 'contact';
      id: string;
      name: string;
      email: string | null;
      imageUrl: string | null;
    }
  | {
      kind: 'company';
      id: string;
      name: string;
      logoUrl: string | null;
      logoDarkUrl: string | null;
      logoTone: string | null;
    };

export type EnrichmentQueueRow = {
  id: string;
  state: 'running' | 'queued' | 'failed';
  line: string;
  startedAt: string | null;
  subject: EnrichmentQueueSubject;
};

export type EnrichmentScheduledRow = {
  id: string;
  due: string;
  subject: EnrichmentQueueSubject;
};

export type EnrichmentQueue = {
  rows: EnrichmentQueueRow[];
  total: number;
  scheduled: EnrichmentScheduledRow[];
  scheduledTotal: number;
};

export const enrichmentService = {
  async getQueue(limit: number = 20): Promise<EnrichmentQueue> {
    return handleRequest("get", apiEndpoints.enrichmentQueue(limit));
  },

  async enrichCompany(id: number | string): Promise<any> {
    return handleRequest("post", apiEndpoints.enrichCompany(id));
  },

  async enrichContact(id: number | string): Promise<any> {
    return handleRequest("post", apiEndpoints.enrichContact(id));
  },

  async runPending(): Promise<{ processedCompanies: number; processedContacts: number }> {
    return handleRequest("post", apiEndpoints.runPendingEnrichment);
  },
};
