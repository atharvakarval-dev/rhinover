import {
  useQuery,
  useQueryClient,
  UseQueryResult,
} from "@tanstack/react-query";

/**
 * Configuration for detail API hook
 */
export interface UseDetailApiConfig<TResponse, TParams> {
  /** Unique query key prefix (e.g., 'contact-detail', 'company-detail') */
  queryKey: string;
  /** Service function that fetches the detail */
  fetchService: (params: TParams) => Promise<TResponse>;
  /** Parameters for the query */
  params: TParams;
  /** Whether the query should be enabled (defaults to checking if id exists) */
  enabled?: boolean;
}

/**
 * Extended query result with cache clearing utility
 */
export type DetailApiResult<TResponse> = UseQueryResult<TResponse, Error> & {
  /** Clear the detail cache for this query */
  clearCache: () => void;
};

/**
 * Generic detail API hook factory
 *
 * Provides a reusable pattern for fetching detail data with:
 * - Automatic query key management
 * - Cache invalidation utility
 * - Conditional fetching based on params
 *
 * @example
 * ```typescript
 * export const useContactDetailApi = (params: { id: string | undefined }) => {
 *   return useDetailApi({
 *     queryKey: 'contact-detail',
 *     fetchService: fetchContactDetailService,
 *     params,
 *     enabled: !!params.id
 *   });
 * };
 * ```
 */
export const useDetailApi = <
  TResponse,
  TParams extends { id?: string | number | undefined },
>(
  config: UseDetailApiConfig<TResponse, TParams>,
): DetailApiResult<TResponse> => {
  const { queryKey, fetchService, params, enabled } = config;
  const queryClient = useQueryClient();

  // Default enabled state: only fetch if id is provided
  const shouldFetch = enabled !== undefined ? enabled : !!params.id;

  const query = useQuery<TResponse, Error>({
    queryKey: [queryKey, params],
    queryFn: () => fetchService(params),
    enabled: shouldFetch,
  });

  /**
   * Clear the cache for this specific detail query
   */
  const clearCache = () => {
    queryClient.invalidateQueries({ queryKey: [queryKey, params] });
  };

  return {
    ...query,
    clearCache,
  };
};

/**
 * Create a typed detail API hook for a specific entity
 *
 * @example
 * ```typescript
 * // In useContactDetailApi.ts
 * export const useContactDetailApi = createDetailApiHook({
 *   queryKey: 'contact-detail',
 *   fetchService: fetchContactDetailService,
 * });
 *
 * // Usage
 * const { data, isLoading, clearCache } = useContactDetailApi({ id: contactId });
 * ```
 */
export const createDetailApiHook = <
  TResponse,
  TParams extends { id?: string | number | undefined },
>(baseConfig: {
  queryKey: string;
  fetchService: (params: TParams) => Promise<TResponse>;
}) => {
  return (params: TParams, enabled?: boolean): DetailApiResult<TResponse> => {
    return useDetailApi({
      ...baseConfig,
      params,
      enabled,
    });
  };
};
