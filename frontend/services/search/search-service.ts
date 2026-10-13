import { api } from "@/config/http-api/http-api";

export interface FilterRule {
  id: string;
  field: string;
  operator: string;
  value: string;
}

export interface FilterGroup {
  id: string;
  operator: "AND" | "OR";
  rules: Array<FilterRule | FilterGroup>;
}

export interface SavedView {
  id: number;
  name: string;
  objectType: "contact" | "company" | "deal" | "lead" | "callLog";
  filters: FilterGroup;
  columns: string[];
  sort: Array<{ field: string; direction: "ASC" | "DESC" }>;
  visibility: "private" | "shared";
  isDefault: boolean;
  isStandard?: boolean;
  viewType?: "list" | "kanban";
}

export interface SavedViewRecords {
  records: Array<Record<string, string | number | boolean | null>>;
  total: number;
  take: number;
  skip: number;
  columns: string[];
}

export type BulkRecordAction = "assign" | "update" | "tag" | "delete";

export const runBulkRecordAction = async (
  objectType: SavedView["objectType"],
  payload: {
    ids: number[];
    action: BulkRecordAction;
    ownerId?: number;
    field?: string;
    value?: string;
    tag?: string;
    tagOperation?: "add" | "remove";
  },
) =>
  (
    await api.post<{ updated?: number; deleted?: number }>(
      `/search/bulk/${objectType}`,
      payload,
    )
  ).data;

export const fetchSavedViews = async (objectType?: string) =>
  (await api.get<SavedView[]>("/search/views", { params: { objectType } })).data;
export const createSavedView = async (view: Omit<SavedView, "id">) =>
  (await api.post<SavedView>("/search/views", view)).data;
export const updateSavedView = async (
  id: number,
  view: Omit<SavedView, "id">,
) => (await api.put<SavedView>(`/search/views/${id}`, view)).data;
export const deleteSavedView = async (id: number) =>
  (await api.delete<{ deleted: boolean }>(`/search/views/${id}`)).data;
export const fetchSavedViewRecords = async (
  id: number,
  take: number,
  skip: number,
) =>
  (
    await api.get<SavedViewRecords>(`/search/views/${id}/records`, {
      params: { take, skip },
    })
  ).data;
