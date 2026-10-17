import handleRequest from '@/services/api-service';

export interface SdkApiKeyRecord {
  id: number;
  apiKey: string;
  organizationId: number;
  pipelineId: number | null;
  isActive: boolean;
  createdAt: string;
}

export const getSdkApiKeysService = async (): Promise<SdkApiKeyRecord[]> => {
  return await handleRequest<SdkApiKeyRecord[]>('get', '/sdk/api-keys');
};

export const generateSdkApiKeyService = async (): Promise<{ apiKey: string }> => {
  return await handleRequest<{ apiKey: string }>('post', '/sdk/api-keys');
};
