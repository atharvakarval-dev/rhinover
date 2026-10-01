import { useCallback, useEffect, useRef, useState } from "react";

import { UseQueryResult } from "@tanstack/react-query";

import { PAGINATION_DEFAULT, ROW_ACTIONS } from "@/constants/data-table";

/**
 * Generic list container hook configuration
 */
export interface UseListContainerConfig<
  TListData,
  TDetailData,
  TListParams extends PaginationParams,
  TRowData,
  TDetailParams = { id: string | number | undefined }
> {
  /** Hook for fetching list data */
  useListApi: (params: TListParams) => UseQueryResult<TListData, Error>;
  /** Hook for fetching detail data (optional) */
  useDetailApi?: (params: TDetailParams) => UseQueryResult<TDetailData, Error> & {
    [key: string]: any; // Allow any additional properties like clearContactDetailCache, clearCompanyDetailCache, etc.
  };
  /** Initial list parameters */
  initialParams?: Partial<TListParams>;
  /** Custom row action handlers */
  onRowAction?: (data: TRowData, action: string) => void | boolean;
  /** Search parameter builder */
  buildSearchParams?: (searchValue: string) => Partial<TListParams>;
  /** Transform edit item ID to detail params */
  transformDetailParams?: (id: string | number | undefined) => TDetailParams;
}

/**
 * Base pagination parameters interface
 */
export interface PaginationParams {
  skip: number;
  take: number;
  filter?: {
    query?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

/**
 * Filter values type for applying filters
 */
export interface FilterValues {
  [key: string]: any;
}

/**
 * Generic list container hook return type
 */
export interface UseListContainerReturn<
  TListData,
  TDetailData,
  TListParams extends PaginationParams,
  TRowData
> {
  listParams: TListParams;
  data: TListData | undefined;
  isLoading: boolean;
  detailData: TDetailData | undefined;
  detailLoading: boolean;
  editItemId: string | number | undefined;
  setEditItemId: (id: string | number | undefined) => void;
  handleFilterApply: (values: FilterValues) => void;
  handleSearch: (value: string) => void;
  handlePaginationChange: (skip: number, take: number) => void;
  handleRowActions: (data: TRowData, action: string) => void;
  handleUpdateSuccess: () => void;
}

/**
 * Generic list container hook that encapsulates common list management logic
 *
 * @example
 * ```typescript
 * const contactsHook = useListContainer({
 *   useListApi: useContactsListApi,
 *   useDetailApi: useContactDetailApi,
 *   onRowAction: (data, action) => {
 *     if (action === ROW_ACTIONS.VIEW) {
 *       router.push(`/contacts/${data.id}`);
 *       return true; // Prevent default
 *     }
 *   }
 * });
 * ```
 */
export const useListContainer = <
  TListData = any,
  TDetailData = any,
  TListParams extends PaginationParams = PaginationParams,
  TRowData = any,
  TDetailParams = { id: string | number | undefined }
>(
  config: UseListContainerConfig<TListData, TDetailData, TListParams, TRowData, TDetailParams>
): UseListContainerReturn<TListData, TDetailData, TListParams, TRowData> => {
  const {
    useListApi,
    useDetailApi,
    initialParams,
    onRowAction,
    buildSearchParams,
    transformDetailParams,
  } = config;

  const [editItemId, setEditItemId] = useState<string | number | undefined>(undefined);
  const [listParams, setListParams] = useState<TListParams>({
    skip: PAGINATION_DEFAULT.skip,
    take: PAGINATION_DEFAULT.take,
    ...initialParams,
  } as TListParams);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Fetch list data
  const { data, isLoading } = useListApi(listParams);

  // Fetch detail data if hook is provided
  const detailParams = transformDetailParams
    ? transformDetailParams(editItemId)
    : ({ id: editItemId } as TDetailParams);
  const detailQuery = useDetailApi?.(detailParams);
  const detailData = detailQuery?.data;
  const detailLoading = detailQuery?.isLoading ?? false;

  // Try to find the clear cache function with various naming conventions
  const clearDetailCache = detailQuery?.clearCache
    || detailQuery?.clearContactDetailCache
    || detailQuery?.clearCompanyDetailCache
    || detailQuery?.clearUserDetailCache
    || detailQuery?.clearPipelineDetailCache;

  /**
   * Apply filters to the list
   */
  const handleFilterApply = useCallback((values: FilterValues) => {
    setListParams((prev) => ({ ...prev, ...values }));
  }, []);

  /**
   * Handle search with debouncing
   */
  const handleSearch = useCallback((value: string) => {
    if (searchTimer.current) {clearTimeout(searchTimer.current);}
    searchTimer.current = setTimeout(() => {
      if (value) {
        const searchParams = buildSearchParams
          ? buildSearchParams(value)
          : { skip: 0, filter: { query: value } };
        setListParams((prev) => ({ ...prev, ...searchParams } as TListParams));
      } else {
        setListParams((prev) => ({
          ...prev,
          skip: 0,
          take: PAGINATION_DEFAULT.take,
          filter: undefined,
        } as TListParams));
      }
    }, 500);
  }, [buildSearchParams]);

  useEffect(() => () => {
    if (searchTimer.current) {clearTimeout(searchTimer.current);}
  }, []);

  /**
   * Handle pagination changes
   */
  const handlePaginationChange = useCallback((skip: number, take: number) => {
    setListParams((prev) => ({ ...prev, skip, take }));
  }, []);

  /**
   * Handle row actions (edit, delete, view, etc.)
   */
  const handleRowActions = useCallback(
    (data: TRowData, action: string) => {
      // Allow custom handler to override default behavior
      const customHandled = onRowAction?.(data, action);
      if (customHandled) {return;}

      // Default action handlers
      switch (action) {
        case ROW_ACTIONS.EDIT:
          setEditItemId((data as any).id);
          break;
        case ROW_ACTIONS.DELETE:
          // Default: no-op, should be handled by custom handler
          break;
        default:
          break;
      }
    },
    [onRowAction]
  );

  /**
   * Handle successful update/edit completion
   */
  const handleUpdateSuccess = useCallback(() => {
    clearDetailCache?.();
    setEditItemId(undefined);
  }, [clearDetailCache]);

  return {
    listParams,
    data,
    isLoading,
    detailData,
    detailLoading,
    editItemId,
    setEditItemId,
    handleFilterApply,
    handleSearch,
    handlePaginationChange,
    handleRowActions,
    handleUpdateSuccess,
  };
};
