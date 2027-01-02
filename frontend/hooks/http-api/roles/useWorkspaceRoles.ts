"use client";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/config/http-api/http-api";

export type AccessLevel = "none" | "view" | "work" | "manage";
export type RoleArea = "records" | "activities" | "catalog" | "reports" | "pipelines";
export type RoleAccess = Record<RoleArea, AccessLevel>;
export type WorkspaceRole = {
  id: number | null;
  value: string;
  name: string;
  description: string;
  system: boolean;
  members: number;
  access: RoleAccess | null;
};
export type RoleMember = {
  id: number;
  userId: number;
  name: string;
  email: string;
  role: string;
  customRoleId: number | null;
};
export type MyAccess = {
  role: string;
  roleName: string;
  isCustom: boolean;
  access: RoleAccess | null;
  canManageRoles: boolean;
};

export const ROLE_LIST_KEY = ["workspace-roles"];
export const ROLE_ACCESS_KEY = ["workspace-role-access"];
export const ROLE_MEMBERS_KEY = ["workspace-role-members"];

export function useRoleAccess() {
  return useQuery({
    queryKey: ROLE_ACCESS_KEY,
    queryFn: async () => (await api.get<MyAccess>("roles/access")).data,
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    retry: false,
  });
}

export function useWorkspaceRoles(enabled = true) {
  return useQuery({
    queryKey: ROLE_LIST_KEY,
    queryFn: async () => (await api.get<{ roles: WorkspaceRole[] }>("roles")).data.roles,
    enabled,
    retry: false,
  });
}

export function useRoleMembers(roleId: number | null) {
  return useQuery({
    queryKey: [...ROLE_MEMBERS_KEY, roleId],
    queryFn: async () =>
      (await api.get<{ roleId: number; roleName: string; members: RoleMember[] }>(`roles/${roleId}/members`)).data,
    enabled: roleId != null,
    retry: false,
  });
}

export function useAssignRoleMemberMutation() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ memberId, role }: { memberId: number; role: string }) =>
      (await api.post(`roles/members/${memberId}/assign`, { role })).data,
    onSuccess: async () => {
      await Promise.all([
        qc.invalidateQueries({ queryKey: ROLE_LIST_KEY }),
        qc.invalidateQueries({ queryKey: ROLE_ACCESS_KEY }),
        qc.invalidateQueries({ queryKey: ROLE_MEMBERS_KEY }),
        qc.invalidateQueries({ queryKey: ["users-list"] }),
      ]);
    },
  });
}

export function customCanOpen(path: string, access: RoleAccess | null) {
  if (path === "/settings/roles") return true;
  if (!access) return false;
  if (path.startsWith("/settings/goals")) return access.reports !== "none";
  const section = path.split("/")[1];
  switch (section) {
    case "leads":
    case "deals":
    case "contacts":
    case "companies":
    case "pipelines":
    case "forms":
      return access.records !== "none";
    case "call-logs":
    case "tasks":
    case "nurture-queue":
      return access.activities !== "none";
    case "products":
      return access.catalog !== "none";
    case "dashboard":
      return access.reports !== "none";
    default:
      return false;
  }
}
