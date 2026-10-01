import { useCallback, useMemo, useState } from "react";

import { UseQueryResult } from "@tanstack/react-query";
import { debounce } from "lodash";

import { PAGINATION_DEFAULT, ROW_ACTIONS } from "@/constants/data-table";

export interface PaginationParams {
  skip: number;
  take: number;
  filter?: {
    query?: string;
    [key: string]: any;
  };
  [key: string]: any;
}

export interface FilterValues {
    [key: string]: any;
}

export interface UseListConfig<TListParams extends PaginationParams, TListData, TRowData> {
    useListApi: (params: TListParams) => UseQueryResult<TListData, Error>;
    onRowAction?: (data: TRowData, action: ROW_ACTIONS) => void | boolean;
    initialParams?: Partial<TListParams>;
}

export interface UseListReturn<TListData, TListParams extends PaginationParams, TRowData> {
    data: TListData | undefined,
    listParams: TListParams,
    isLoading: boolean;
    editItemId: string | number | undefined;
    handleRowActions: (data: TRowData, action: ROW_ACTIONS) => void;
    handleFilterApply: (values: FilterValues) => void,
    handleSearch: (value: string) => void;
    handlePaginationChange: (skip: number, take: number) => void;
    handleUpdateSuccess: () => void;
}

export const useList = <
        TListParams extends PaginationParams = PaginationParams,
        TListData = any,
        TRowData = any,
    >(
      config: UseListConfig<TListParams, TListData, TRowData>
    ): UseListReturn<TListData, TListParams, TRowData> => {
        const { useListApi, onRowAction, initialParams } = config;
        const [editItemId, setEditItemId] = useState<string | number | undefined>(undefined);
        const [listParams, setListParams] = useState<TListParams>({
            skip: PAGINATION_DEFAULT.skip,
            take: PAGINATION_DEFAULT.take,
            ...initialParams,
          } as TListParams);

        const { data, isLoading } = useListApi(listParams);

        const handleFilterApply = useCallback((values: FilterValues) => {
            setListParams((prev) => ({ ...prev, filter: { ...prev.filter, ...values } }));
        }, []);

        const handleRowActions = useCallback(
            (data: TRowData, action: ROW_ACTIONS) => {
              const actionHandled = onRowAction?.(data, action);
              if (actionHandled) {return;}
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

        const handleSearch = useMemo(
            () => debounce((value: string) => {
                if (value) {
                    const searchParams = { skip: 0, filter: { query: value } };
                    setListParams((prev) => ({ ...prev, ...searchParams } as TListParams));
                } else {
                    setListParams((prev) => ({
                        ...prev,
                        skip: 0,
                        take: PAGINATION_DEFAULT.take,
                        filter: { ...prev.filter, query: '' },
                    } as TListParams));
                }
            }, 500),
            []
        );

        const handlePaginationChange = useCallback((skip: number, take: number) => {
            setListParams((prev) => ({ ...prev, skip, take }));
        }, []);

        const handleUpdateSuccess = useCallback(() => {
            setEditItemId(undefined);
        }, []);

        return {
            data,
            listParams,
            isLoading,
            editItemId,
            handleRowActions,
            handleSearch,
            handleFilterApply,
            handlePaginationChange,
            handleUpdateSuccess,
        }
}
