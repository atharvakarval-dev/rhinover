"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  ShieldCheck,
  LockKeyhole,
  Users,
  Pencil,
  Copy,
  Trash2,
  X,
  ArrowUpRight,
  Check,
  RotateCcw,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  Eye,
  Waypoints,
  Package,
  ListTodo,
} from "lucide-react";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { PageHeader } from "@/components/common/page-header";
import {
  useRoleAccess,
  useWorkspaceRoles,
  useRoleMembers,
  useAssignRoleMemberMutation,
  ROLE_LIST_KEY,
  ROLE_ACCESS_KEY,
  ROLE_MEMBERS_KEY,
  type AccessLevel,
  type RoleAccess,
  type RoleArea,
  type WorkspaceRole,
} from "@/hooks/http-api/roles/useWorkspaceRoles";

const blank: RoleAccess = {
  records: "none",
  activities: "none",
  catalog: "none",
  reports: "none",
  pipelines: "none",
};

const templates = [
  {
    name: "Sales representative",
    description: "Manage customers, deals, forms and daily follow-ups.",
    icon: BriefcaseBusiness,
    access: {
      records: "work",
      activities: "work",
      catalog: "view",
      reports: "none",
      pipelines: "none",
    } as RoleAccess,
  },
  {
    name: "Sales manager",
    description: "Manage sales operations, goals, and review team performance.",
    icon: ChartNoAxesCombined,
    access: {
      records: "manage",
      activities: "manage",
      catalog: "work",
      reports: "view",
      pipelines: "manage",
    } as RoleAccess,
  },
  {
    name: "Read-only analyst",
    description: "View CRM data, goals and reports without changing records.",
    icon: Eye,
    access: {
      records: "view",
      activities: "view",
      catalog: "view",
      reports: "view",
      pipelines: "none",
    } as RoleAccess,
  },
];

const areas: {
  key: RoleArea;
  shortLabel: string;
  label: string;
  description: string;
  levels: AccessLevel[];
  icon: typeof Eye;
}[] = [
  {
    key: "records",
    shortLabel: "Records",
    label: "Customer, deal & form records",
    description: "Leads, contacts, companies, deals, forms and their linked records.",
    levels: ["none", "view", "work", "manage"],
    icon: BriefcaseBusiness,
  },
  {
    key: "activities",
    shortLabel: "Activities",
    label: "Daily sales work",
    description: "Tasks, notes, manual calls, files, meetings and nurture.",
    levels: ["none", "view", "work", "manage"],
    icon: ListTodo,
  },
  {
    key: "catalog",
    shortLabel: "Catalog",
    label: "Products & pricing",
    description: "Product catalog and pricing records.",
    levels: ["none", "view", "work", "manage"],
    icon: Package,
  },
  {
    key: "reports",
    shortLabel: "Reports",
    label: "Reports, dashboard & goals",
    description: "Workspace-wide revenue, pipeline, goals and performance metrics. Creating/deleting goals also requires Records Manage.",
    levels: ["none", "view"],
    icon: ChartNoAxesCombined,
  },
  {
    key: "pipelines",
    shortLabel: "Pipelines",
    label: "Pipeline configuration",
    description: "Create, edit or remove pipelines and stages. CRM access already includes viewing pipelines.",
    levels: ["none", "manage"],
    icon: Waypoints,
  },
];

const labels: Record<AccessLevel, string> = {
  none: "No access",
  view: "View",
  work: "Create & edit",
  manage: "Manage",
};

const shortLabels: Record<AccessLevel, string> = {
  none: "Off",
  view: "View",
  work: "Edit",
  manage: "Manage",
};

const chipStyles: Record<AccessLevel, string> = {
  none: "bg-charcoal-50 text-spruce-400 border-charcoal-100",
  view: "bg-sky-50 text-sky-800 border-sky-200",
  work: "bg-[#eaf3ed] text-spruce-900 border-emerald-200",
  manage: "bg-spruce-900 text-white border-spruce-900",
};

type Draft = {
  id?: number;
  name: string;
  description: string;
  access: RoleAccess;
  members: number;
  templateName?: string;
};

function errorMessage(error: unknown) {
  const e = error as { response?: { data?: { message?: string | string[] } } };
  const message = e?.response?.data?.message;
  return Array.isArray(message)
    ? message.join(". ")
    : message || "That change could not be saved. Please try again.";
}

function describe(access: RoleAccess | null) {
  if (!access) return "Full built-in permissions";
  const count = areas.filter((a) => access[a.key] !== "none").length;
  return count ? `${count} of ${areas.length} permission groups` : "No CRM access";
}

export default function RolesPage() {
  const mine = useRoleAccess();
  const admin = mine.data?.canManageRoles === true;
  const roles = useWorkspaceRoles(admin);
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<WorkspaceRole | null>(null);
  const [membersRole, setMembersRole] = useState<WorkspaceRole | null>(null);

  const membersQuery = useRoleMembers(membersRole?.id ?? null);
  const assignMutation = useAssignRoleMemberMutation();

  const filtered = useMemo(
    () =>
      (roles.data ?? []).filter((r) =>
        `${r.name} ${r.description}`.toLowerCase().includes(search.trim().toLowerCase()),
      ),
    [roles.data, search],
  );

  const create = (template?: (typeof templates)[number]) => {
    setError("");
    setDraft({
      name: template?.name ?? "",
      description: template?.description ?? "",
      access: { ...(template?.access ?? blank) },
      members: 0,
      templateName: template?.name,
    });
  };

  const change = (key: RoleArea, level: AccessLevel) => {
    if (!draft) return;
    const access = { ...draft.access, [key]: level };
    if (key === "records" && level === "none") {
      Object.assign(access, { activities: "none", reports: "none", pipelines: "none" });
    }
    if (key === "activities" && level === "none") access.reports = "none";
    if ((key === "activities" || key === "reports" || key === "pipelines") && level !== "none" && access.records === "none") {
      access.records = "view";
    }
    if (key === "reports" && level !== "none" && access.activities === "none") {
      access.activities = "view";
    }
    setDraft({ ...draft, access });
  };

  const refresh = async () => {
    await Promise.all([
      qc.invalidateQueries({ queryKey: ROLE_LIST_KEY }),
      qc.invalidateQueries({ queryKey: ROLE_ACCESS_KEY }),
      qc.invalidateQueries({ queryKey: ROLE_MEMBERS_KEY }),
      qc.invalidateQueries({ queryKey: ["users-list"] }),
    ]);
  };

  const save = useMutation({
    mutationFn: async (d: Draft) => {
      const body = { name: d.name.trim(), description: d.description.trim(), access: d.access };
      return d.id ? api.patch(`roles/${d.id}`, body) : api.post("roles", body);
    },
    onSuccess: async (_, variables) => {
      await refresh();
      toast.success(variables.id ? "Role updated" : "Role created");
      setDraft(null);
      setError("");
    },
    onError: (e) => {
      const msg = errorMessage(e);
      setError(msg);
      toast.error(msg);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: number) => api.delete(`roles/${id}`),
    onSuccess: async () => {
      await refresh();
      toast.success("Role deleted");
      setDeleteTarget(null);
      setError("");
    },
    onError: (e) => {
      const msg = errorMessage(e);
      setError(msg);
      toast.error(msg);
    },
  });

  const handleReassign = async (memberId: number, newRole: string) => {
    try {
      await assignMutation.mutateAsync({ memberId, role: newRole });
      toast.success("Member role updated");
    } catch (e) {
      toast.error(errorMessage(e));
    }
  };

  const roleOptions = (roles.data ?? []).map((r) => ({
    value: r.value,
    label: r.name,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-12">
      <PageHeader
        icon={ShieldCheck}
        title="Roles & access"
        description="Give each teammate the tools they need, without giving everyone admin access."
        actions={
          admin ? (
            <Button onClick={() => create()} className="cursor-pointer">
              <Plus className="size-4" /> Create role
            </Button>
          ) : undefined
        }
      />

      {mine.isPending ? (
        <div className="rounded-lg border bg-white p-8 text-center text-sm">
          Loading workspace access…
        </div>
      ) : mine.isError ? (
        <div role="alert" className="rounded-lg border bg-white p-6">
          Unable to load workspace access.{" "}
          <button className="underline" onClick={() => mine.refetch()}>
            Try again
          </button>
        </div>
      ) : !admin ? (
        <section className="rounded-xl border border-charcoal-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <ShieldCheck className="size-5" />
            <h2 className="font-semibold">Your role: {mine.data?.roleName}</h2>
          </div>
          <p className="mt-2 text-sm text-spruce-600">
            Contact a workspace admin to change your access.
          </p>
          {mine.data?.isCustom &&
            areas.map((a) => (
              <div key={a.key} className="flex justify-between border-b py-4 text-sm">
                <span>{a.label}</span>
                <strong>{labels[mine.data?.access?.[a.key] ?? "none"]}</strong>
              </div>
            ))}
        </section>
      ) : (
        <>
          <section>
            <h2 className="text-sm font-semibold text-spruce-900 mb-3">
              Start with a role template
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              {templates.map((t) => (
                <button
                  key={t.name}
                  type="button"
                  onClick={() => create(t)}
                  className="group rounded-xl border border-charcoal-200 bg-white p-4 text-left hover:border-spruce-700 focus-visible:ring-2 focus-visible:ring-spruce-700 transition-colors cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-[#eaf3ed] text-spruce-800">
                      <t.icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-4 text-spruce-500 group-hover:text-spruce-900" />
                  </div>
                  <h3 className="font-semibold mt-3 text-sm text-spruce-950">{t.name}</h3>
                  <p className="text-xs text-spruce-600 mt-1 leading-relaxed">{t.description}</p>
                  <div className="flex flex-wrap gap-1 mt-3">
                    {areas
                      .filter((a) => t.access[a.key] !== "none")
                      .map((a) => (
                        <span
                          key={a.key}
                          className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${chipStyles[t.access[a.key]]}`}
                        >
                          {a.shortLabel}: {shortLabels[t.access[a.key]]}
                        </span>
                      ))}
                  </div>
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-charcoal-200 bg-white overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-charcoal-100">
              <div>
                <h2 className="font-semibold text-spruce-950">Workspace roles</h2>
                <p className="text-xs text-spruce-500 mt-1">
                  Assign a role when adding or editing a team member, or click a member count to reassign inline.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  href="/users"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-spruce-800 hover:underline"
                >
                  <Users className="size-4" /> Manage team <ArrowUpRight className="size-3" />
                </Link>
                <label className="flex items-center gap-2 border rounded-md px-3 py-1.5 w-full sm:w-60">
                  <Search className="size-4 text-spruce-500" />
                  <input
                    className="w-full bg-transparent text-xs outline-none"
                    placeholder="Search roles"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    aria-label="Search roles"
                  />
                </label>
              </div>
            </div>

            {roles.isPending ? (
              <div className="p-8 text-sm text-center">Loading roles…</div>
            ) : roles.isError ? (
              <div role="alert" className="p-6 text-sm">
                Could not load roles.{" "}
                <button onClick={() => roles.refetch()} className="underline">
                  Retry
                </button>
              </div>
            ) : !filtered.length ? (
              <p className="p-8 text-center text-sm">No roles match your search.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm min-w-[680px]">
                  <thead className="bg-[#f7f8f6] text-spruce-600 text-xs text-left">
                    <tr>
                      <th className="px-5 py-3 font-medium">Role</th>
                      <th className="px-4 py-3 font-medium">Access</th>
                      <th className="px-4 py-3 font-medium">Members</th>
                      <th className="px-5 py-3 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-charcoal-100">
                    {filtered.map((r) => (
                      <tr key={r.value} className="hover:bg-[#fafaf8]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 font-semibold text-spruce-950">
                            {r.name}
                            {r.system && (
                              <LockKeyhole
                                className="size-3 text-spruce-500"
                                aria-label="System role"
                              />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-spruce-600 max-w-sm">
                            {r.description || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-4">
                          {!r.access ? (
                            <span className="text-xs text-spruce-500">
                              {r.name === "Admin" ? "All workspace permissions" : "Standard built-in access"}
                            </span>
                          ) : (
                            <div className="flex flex-wrap gap-1 max-w-md">
                              {areas.map((a) => (
                                <span
                                  key={a.key}
                                  className={`text-[10px] font-medium px-1.5 py-0.5 rounded border ${chipStyles[r.access![a.key]]}`}
                                >
                                  {a.shortLabel}: {shortLabels[r.access![a.key]]}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-4 tabular-nums">
                          {!r.system && r.id ? (
                            <button
                              type="button"
                              onClick={() => setMembersRole(r)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-spruce-800 hover:underline cursor-pointer"
                              title="View and reassign members"
                            >
                              <Users className="size-3.5 text-spruce-500" />
                              {r.members}
                            </button>
                          ) : (
                            <span className="text-xs text-spruce-700">{r.members}</span>
                          )}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex justify-end gap-1">
                            {!r.system && r.access ? (
                              <>
                                <button
                                  className="p-2 rounded hover:bg-charcoal-100 cursor-pointer"
                                  aria-label={`Edit ${r.name}`}
                                  onClick={() => {
                                    setError("");
                                    setDraft({
                                      id: r.id!,
                                      name: r.name,
                                      description: r.description,
                                      access: { ...r.access! },
                                      members: r.members,
                                    });
                                  }}
                                >
                                  <Pencil className="size-4" />
                                </button>
                                <button
                                  className="p-2 rounded hover:bg-charcoal-100 cursor-pointer"
                                  aria-label={`Duplicate ${r.name}`}
                                  onClick={() => {
                                    setError("");
                                    setDraft({
                                      name: r.name + " copy",
                                      description: r.description,
                                      access: { ...r.access! },
                                      members: 0,
                                    });
                                  }}
                                >
                                  <Copy className="size-4" />
                                </button>
                                <button
                                  disabled={r.members > 0}
                                  title={
                                    r.members > 0
                                      ? "Click member count to reassign members first"
                                      : "Delete role"
                                  }
                                  className="p-2 rounded text-red-700 hover:bg-red-50 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                                  aria-label={`Delete ${r.name}`}
                                  onClick={() => {
                                    setError("");
                                    setDeleteTarget(r);
                                  }}
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-spruce-500">Built in</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <p className="text-xs text-spruce-600 leading-relaxed">
            Custom roles use workspace-wide access. Viewing CRM records includes linked identities.
            Integration credentials, billing changes, user management and automation remain unavailable to custom roles.
          </p>
        </>
      )}

      {/* Create / Edit Role Drawer */}
      <Drawer
        open={!!draft}
        onOpenChange={(open) => {
          if (!open && !save.isPending) setDraft(null);
        }}
        direction="right"
      >
        <DrawerContent className="w-full sm:!max-w-2xl h-full">
          {draft && (
            <>
              <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
                <div>
                  <DrawerTitle className="text-lg font-semibold">
                    {draft.id ? "Edit role" : "Create a role"}
                  </DrawerTitle>
                  <p className="text-xs text-spruce-600 mt-1">
                    {draft.id
                      ? `Changes apply immediately to ${draft.members} assigned member(s).`
                      : draft.templateName
                        ? `Started from the ${draft.templateName} template.`
                        : "Choose what team members can see and do."}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close role editor"
                  onClick={() => !save.isPending && setDraft(null)}
                  className="cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </header>

              <form
                className="flex flex-1 flex-col min-h-0"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (draft.name.trim()) save.mutate(draft);
                }}
              >
                <div className="flex-1 overflow-y-auto space-y-5 p-6">
                  <label className="block text-sm font-medium">
                    Role name
                    <input
                      autoFocus
                      className="block w-full border rounded-md px-3 py-2 mt-1 font-normal"
                      value={draft.name}
                      maxLength={80}
                      required
                      placeholder="e.g. Sales representative"
                      onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    />
                  </label>

                  <label className="block text-sm font-medium">
                    Description <span className="text-spruce-500 font-normal">(optional)</span>
                    <textarea
                      className="block w-full border rounded-md px-3 py-2 mt-1 font-normal"
                      rows={2}
                      maxLength={500}
                      value={draft.description}
                      onChange={(e) => setDraft({ ...draft, description: e.target.value })}
                    />
                  </label>

                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-sm">Choose access</h3>
                      <p className="text-xs text-spruce-600 mt-1">
                        View is read-only. Create &amp; edit allows daily work. Manage also allows archiving or deleting records.
                      </p>
                    </div>
                    {draft.templateName && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="text-xs shrink-0"
                        onClick={() => {
                          const tpl = templates.find((t) => t.name === draft.templateName);
                          if (tpl) setDraft({ ...draft, access: { ...tpl.access } });
                        }}
                      >
                        <RotateCcw className="size-3 mr-1" /> Reset template
                      </Button>
                    )}
                  </div>

                  <div className="divide-y rounded-lg border">
                    {areas.map((a) => (
                      <fieldset key={a.key} className="px-4 py-4">
                        <legend className="sr-only">{a.label}</legend>
                        <div className="flex items-start gap-2">
                          <a.icon className="size-4 mt-0.5 text-spruce-700" />
                          <div>
                            <div className="text-sm font-semibold">{a.label}</div>
                            <p className="text-xs text-spruce-600 leading-relaxed mt-1">
                              {a.description}
                            </p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 mt-3">
                          {a.levels.map((level) => (
                            <button
                              type="button"
                              key={level}
                              aria-pressed={draft.access[a.key] === level}
                              onClick={() => change(a.key, level)}
                              className={`rounded-md border px-2 py-2 text-xs font-medium cursor-pointer transition-colors ${
                                draft.access[a.key] === level
                                  ? "border-spruce-700 bg-[#eaf3ed] text-spruce-950"
                                  : "border-charcoal-100 hover:bg-charcoal-50 text-spruce-600"
                              }`}
                            >
                              {labels[level]}
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    ))}
                  </div>

                  <div className="rounded-lg border border-charcoal-200 bg-[#f7f8f6] p-3 flex gap-2">
                    <LockKeyhole className="size-4 shrink-0" />
                    <p className="text-xs leading-relaxed">
                      Workspace administration, billing, external messaging configuration and agent deployment remain protected.
                    </p>
                  </div>

                  {error && (
                    <p role="alert" className="text-sm text-red-700">
                      {error}
                    </p>
                  )}
                </div>

                <footer className="flex items-center justify-between gap-3 border-t px-6 py-4">
                  <span className="text-xs text-spruce-600">
                    <Check className="inline size-3" /> {describe(draft.access)}
                  </span>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={save.isPending}
                      onClick={() => setDraft(null)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" disabled={save.isPending || !draft.name.trim()}>
                      {save.isPending ? "Saving…" : "Save role"}
                    </Button>
                  </div>
                </footer>
              </form>
            </>
          )}
        </DrawerContent>
      </Drawer>

      {/* Role Members Drawer (inline reassignment) */}
      <Drawer
        open={!!membersRole}
        onOpenChange={(open) => !open && setMembersRole(null)}
        direction="right"
      >
        <DrawerContent className="w-full sm:!max-w-lg h-full">
          {membersRole && (
            <>
              <header className="flex items-center justify-between gap-4 border-b px-6 py-4">
                <div>
                  <DrawerTitle className="text-base font-semibold">
                    Members — {membersRole.name}
                  </DrawerTitle>
                  <p className="text-xs text-spruce-600 mt-1">
                    Reassign teammates to another role to move access or unblock deleting this role.
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close members drawer"
                  onClick={() => setMembersRole(null)}
                  className="cursor-pointer"
                >
                  <X className="size-5" />
                </button>
              </header>
              <div className="flex-1 overflow-y-auto p-5 space-y-3">
                {membersQuery.isPending ? (
                  <p className="text-xs text-spruce-500">Loading assigned members…</p>
                ) : membersQuery.isError ? (
                  <p className="text-xs text-red-700">Failed to load members.</p>
                ) : !membersQuery.data?.members.length ? (
                  <p className="text-xs text-spruce-500">
                    No members are currently assigned to this role.
                  </p>
                ) : (
                  membersQuery.data.members.map((m) => (
                    <div
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-charcoal-100 p-3 bg-[#fafaf8]"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-spruce-950 truncate">
                          {m.name}
                        </div>
                        <div className="text-[11px] text-spruce-500 truncate">{m.email}</div>
                      </div>
                      <select
                        aria-label={`Change role for ${m.name}`}
                        value={m.customRoleId ? `custom:${m.customRoleId}` : m.role}
                        disabled={assignMutation.isPending}
                        onChange={(e) => handleReassign(m.id, e.target.value)}
                        className="h-8 rounded-md border border-charcoal-200 bg-white px-2 text-xs text-spruce-900"
                      >
                        {roleOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))
                )}
              </div>
            </>
          )}
        </DrawerContent>
      </Drawer>

      {/* Delete Confirmation Drawer (compact width) */}
      <Drawer
        open={!!deleteTarget}
        onOpenChange={(open) => {
          if (!open && !remove.isPending) setDeleteTarget(null);
        }}
        direction="right"
      >
        <DrawerContent className="w-full sm:!max-w-md">
          <div className="p-6 space-y-4">
            <DrawerTitle>Delete {deleteTarget?.name}?</DrawerTitle>
            <p className="text-sm text-spruce-600">
              This only removes an unassigned custom role. CRM records are not deleted.
            </p>
            {error && (
              <p role="alert" className="text-red-700 text-sm">
                {error}
              </p>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setDeleteTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="destructive"
                disabled={remove.isPending}
                onClick={() => deleteTarget?.id && remove.mutate(deleteTarget.id)}
              >
                {remove.isPending ? "Deleting…" : "Delete role"}
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </div>
  );
}
