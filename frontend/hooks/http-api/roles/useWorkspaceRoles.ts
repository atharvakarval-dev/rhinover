"use client";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/config/http-api/http-api";

export type AccessLevel = "none" | "view" | "work" | "manage";
export type RoleArea = "records" | "activities" | "catalog" | "reports" | "pipelines";
export type RoleAccess = Record<RoleArea, AccessLevel>;
export type WorkspaceRole = { id: number | null; value: string; name: string; description: string; system: boolean; members: number; access: RoleAccess | null };
export type MyAccess = { role: string; roleName: string; isCustom: boolean; access: RoleAccess | null; canManageRoles: boolean };

export const ROLE_LIST_KEY = ["workspace-roles"];
export const ROLE_ACCESS_KEY = ["workspace-role-access"];

export function useRoleAccess() {
  return useQuery({ queryKey: ROLE_ACCESS_KEY, queryFn: async () => (await api.get<MyAccess>("roles/access")).data, staleTime: 15_000, refetchInterval: 30_000, retry: false });
}

export function useWorkspaceRoles(enabled = true) {
  return useQuery({ queryKey: ROLE_LIST_KEY, queryFn: async () => (await api.get<{roles: WorkspaceRole[]}>("roles")).data.roles, enabled, retry: false });
}

export function customCanOpen(path: string, access: RoleAccess | null) {
  if (path === "/settings/roles") return true;
  if (!access) return false;
  const section = path.split("/")[1];
  switch (section) {
    case "leads": case "deals": case "contacts": case "companies": case "pipelines": return access.records !== "none";
    case "call-logs": case "tasks": case "nurture-queue": return access.activities !== "none";
    case "products": return access.catalog !== "none";
    case "dashboard": return access.reports !== "none";
    default: return false;
  }
}
