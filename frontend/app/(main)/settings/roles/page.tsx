"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Search, ShieldCheck, LockKeyhole, Users, Pencil, Copy, Trash2, X, ArrowUpRight, Check, BriefcaseBusiness, ChartNoAxesCombined, Eye, Waypoints, Package, ListTodo } from "lucide-react";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { PageHeader } from "@/components/common/page-header";
import { useRoleAccess, useWorkspaceRoles, ROLE_LIST_KEY, ROLE_ACCESS_KEY, type AccessLevel, type RoleAccess, type RoleArea, type WorkspaceRole } from "@/hooks/http-api/roles/useWorkspaceRoles";

const blank: RoleAccess = { records: "none", activities: "none", catalog: "none", reports: "none", pipelines: "none" };
const templates = [
  { name: "Sales representative", description: "Manage customers, deals and daily follow-ups.", icon: BriefcaseBusiness, access: { records:"work", activities:"work", catalog:"view", reports:"none", pipelines:"none" } as RoleAccess },
  { name: "Sales manager", description: "Manage sales operations and review team performance.", icon: ChartNoAxesCombined, access: { records:"manage", activities:"manage", catalog:"work", reports:"view", pipelines:"manage" } as RoleAccess },
  { name: "Read-only analyst", description: "View CRM data and reports without changing records.", icon: Eye, access: { records:"view", activities:"view", catalog:"view", reports:"view", pipelines:"none" } as RoleAccess },
];

const areas: {key:RoleArea; label:string; description:string; levels:AccessLevel[]; icon:typeof Eye}[] = [
  {key:"records",label:"Customer & deal records",description:"Leads, contacts, companies, deals and their linked records.",levels:["none","view","work","manage"],icon:BriefcaseBusiness},
  {key:"activities",label:"Daily sales work",description:"Tasks, notes, manual calls, files, meetings and nurture.",levels:["none","view","work","manage"],icon:ListTodo},
  {key:"catalog",label:"Products & pricing",description:"Product catalog and pricing records.",levels:["none","view","work","manage"],icon:Package},
  {key:"reports",label:"Reports & dashboard",description:"Workspace-wide revenue, pipeline and performance metrics.",levels:["none","view"],icon:ChartNoAxesCombined},
  {key:"pipelines",label:"Pipeline configuration",description:"Create, edit or remove pipelines and stages. CRM access already includes viewing pipelines.",levels:["none","manage"],icon:Waypoints},
];

const labels: Record<AccessLevel,string> = {none:"No access",view:"View",work:"Create & edit",manage:"Manage"};
type Draft = { id?:number; name:string; description:string; access:RoleAccess; members:number };
function errorMessage(error:unknown) {
  const e = error as {response?:{data?:{message?:string|string[]}}};
  const message = e?.response?.data?.message;
  return Array.isArray(message) ? message.join(". ") : message || "That change could not be saved. Please try again.";
}
function describe(access:RoleAccess|null) {
  if (!access) return "System permissions";
  const count = areas.filter(a=>access[a.key]!=="none").length;
  return count ? `${count} of ${areas.length} permission groups` : "No CRM access";
}

export default function RolesPage() {
  const mine = useRoleAccess();
  const admin = mine.data?.canManageRoles === true;
  const roles = useWorkspaceRoles(admin);
  const qc = useQueryClient();
  const [search,setSearch] = useState("");
  const [draft,setDraft] = useState<Draft|null>(null);
  const [error,setError] = useState("");
  const [deleteTarget,setDeleteTarget] = useState<WorkspaceRole|null>(null);
  const filtered = useMemo(()=> (roles.data??[]).filter(r=>`${r.name} ${r.description}`.toLowerCase().includes(search.trim().toLowerCase())),[roles.data,search]);
  const create = (template?:typeof templates[number])=>{
    setError("");
    setDraft({name:template?.name??"",description:template?.description??"",access:{...(template?.access??blank)},members:0});
  };
  const change = (key:RoleArea,level:AccessLevel)=>{
    if (!draft) return;
    const access = {...draft.access,[key]:level};
    if(key==="records" && level==="none") Object.assign(access,{activities:"none",reports:"none",pipelines:"none"});
    if(key==="activities" && level==="none") access.reports="none";
    if((key==="activities"||key==="reports"||key==="pipelines") && level!=="none" && access.records==="none") access.records="view";
    if(key==="reports" && level!=="none" && access.activities==="none") access.activities="view";
    setDraft({...draft,access});
  };
  const refresh = async()=>{await Promise.all([qc.invalidateQueries({queryKey:ROLE_LIST_KEY}),qc.invalidateQueries({queryKey:ROLE_ACCESS_KEY}),qc.invalidateQueries({queryKey:["users-list"]})]);};
  const save = useMutation({ mutationFn:async (d:Draft)=>{
    const body={name:d.name.trim(),description:d.description.trim(),access:d.access};
    return d.id ? api.patch(`roles/${d.id}`,body) : api.post("roles",body);
  }, onSuccess:async()=>{await refresh();setDraft(null);setError("");}, onError:e=>setError(errorMessage(e))});
  const remove = useMutation({mutationFn:async(id:number)=>api.delete(`roles/${id}`),onSuccess:async()=>{await refresh();setDeleteTarget(null);setError("");},onError:e=>setError(errorMessage(e))});

  return <div className="mx-auto max-w-6xl space-y-5">
    <PageHeader icon={ShieldCheck} title="Roles & access" description="Give each teammate the tools they need, without giving everyone admin access." actions={admin?<Button onClick={()=>create()}><Plus className="size-4"/> Create role</Button>:undefined}/>
    {mine.isPending?<div className="rounded-lg border bg-white p-8 text-center text-sm">Loading workspace access…</div>:mine.isError?<div role="alert" className="rounded-lg border bg-white p-6">Unable to load workspace access. <button className="underline" onClick={()=>mine.refetch()}>Try again</button></div>:!admin?
      <section className="rounded-xl border border-charcoal-200 bg-white p-6">
        <div className="flex items-center gap-3"><ShieldCheck className="size-5"/><h2 className="font-semibold">Your role: {mine.data?.roleName}</h2></div>
        <p className="mt-2 text-sm text-spruce-600">Contact a workspace admin to change your access.</p>
        {mine.data?.isCustom&&areas.map(a=><div key={a.key} className="flex justify-between border-b py-4 text-sm"><span>{a.label}</span><strong>{labels[mine.data?.access?.[a.key]??"none"]}</strong></div>)}
      </section>:<>
      <section>
        <h2 className="text-sm font-semibold text-spruce-900 mb-3">Start with a role template</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {templates.map(t=><button key={t.name} type="button" onClick={()=>create(t)} className="group rounded-xl border border-charcoal-200 bg-white p-4 text-left hover:border-spruce-700 focus-visible:ring-2 focus-visible:ring-spruce-700 transition-colors">
            <div className="flex items-center justify-between"><span className="p-2 rounded-lg bg-[#eaf3ed] text-spruce-800"><t.icon className="size-5"/></span><ArrowUpRight className="size-4 text-spruce-500 group-hover:text-spruce-900"/></div>
            <h3 className="font-semibold mt-3 text-sm text-spruce-950">{t.name}</h3><p className="text-xs text-spruce-600 mt-1 leading-relaxed">{t.description}</p>
          </button>)}
        </div>
      </section>
      <section className="rounded-xl border border-charcoal-200 bg-white overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 p-4 border-b border-charcoal-100">
          <div><h2 className="font-semibold text-spruce-950">Workspace roles</h2><p className="text-xs text-spruce-500 mt-1">Assign a role when adding or editing a team member.</p></div>
          <Link href="/users" className="inline-flex items-center gap-2 text-sm font-medium text-spruce-800 hover:underline"><Users className="size-4"/> Manage team <ArrowUpRight className="size-3"/></Link>
          <label className="flex items-center gap-2 border rounded-md px-3 py-2 w-full sm:w-64"><Search className="size-4 text-spruce-500"/><input className="w-full bg-transparent text-sm outline-none" placeholder="Search roles" value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search roles"/></label>
        </div>
        {roles.isPending?<div className="p-8 text-sm text-center">Loading roles…</div>:roles.isError?<div role="alert" className="p-6 text-sm">Could not load roles. <button onClick={()=>roles.refetch()} className="underline">Retry</button></div>:!filtered.length?<p className="p-8 text-center text-sm">No roles match your search.</p>:
          <div className="overflow-x-auto"><table className="w-full text-sm min-w-[600px]">
            <thead className="bg-[#f7f8f6] text-spruce-600 text-xs text-left"><tr><th className="px-5 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Access</th><th className="px-4 py-3 font-medium">Members</th><th className="px-5 py-3 font-medium text-right">Actions</th></tr></thead>
            <tbody className="divide-y divide-charcoal-100">{filtered.map(r=><tr key={r.value}>
              <td className="px-5 py-4"><div className="flex items-center gap-2 font-semibold text-spruce-950">{r.name}{r.system&&<LockKeyhole className="size-3 text-spruce-500" aria-label="System role"/>}</div><p className="mt-1 text-xs text-spruce-600 max-w-sm">{r.description}</p></td>
              <td className="px-4 py-4 text-xs">{describe(r.access)}</td><td className="px-4 py-4 tabular-nums">{r.members}</td>
              <td className="px-5 py-4"><div className="flex justify-end gap-2">{!r.system&&r.access?<><button className="p-2 rounded hover:bg-charcoal-100" aria-label={`Edit ${r.name}`} onClick={()=>{setError("");setDraft({id:r.id!,name:r.name,description:r.description,access:{...r.access!},members:r.members})}}><Pencil className="size-4"/></button><button className="p-2 rounded hover:bg-charcoal-100" aria-label={`Duplicate ${r.name}`} onClick={()=>{setError("");setDraft({name:r.name+" copy",description:r.description,access:{...r.access!},members:0})}}><Copy className="size-4"/></button><button disabled={r.members>0} title={r.members>0?"Reassign members first":"Delete role"} className="p-2 rounded text-red-700 hover:bg-red-50 disabled:opacity-30" aria-label={`Delete ${r.name}`} onClick={()=>{setError("");setDeleteTarget(r)}}><Trash2 className="size-4"/></button></>:<span className="text-xs text-spruce-500">Built in</span>}</div></td>
            </tr>)}</tbody>
          </table></div>}
      </section>
      <p className="text-xs text-spruce-600 leading-relaxed">Custom roles use workspace-wide access. Viewing CRM records includes linked identities. Integration credentials, billing changes, user management and automation remain unavailable to custom roles.</p>
    </>}
    <Drawer open={!!draft} onOpenChange={open=>{if(!open&&!save.isPending)setDraft(null)}} direction="right">
      <DrawerContent className="w-full sm:!max-w-2xl h-full">
        {draft&&<><header className="flex items-center justify-between gap-4 border-b px-6 py-4"><div><DrawerTitle className="text-lg font-semibold">{draft.id?"Edit role":"Create a role"}</DrawerTitle><p className="text-xs text-spruce-600 mt-1">{draft.id? `Changes apply to ${draft.members} assigned member(s).`:"Choose what team members can see and do."}</p></div><button type="button" aria-label="Close role editor" onClick={()=>!save.isPending&&setDraft(null)}><X className="size-5"/></button></header>
        <form className="flex flex-1 flex-col min-h-0" onSubmit={e=>{e.preventDefault();if(draft.name.trim())save.mutate(draft)}}>
          <div className="flex-1 overflow-y-auto space-y-5 p-6">
            <label className="block text-sm font-medium">Role name<input autoFocus className="block w-full border rounded-md px-3 py-2 mt-1 font-normal" value={draft.name} maxLength={80} required placeholder="e.g. Sales representative" onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
            <label className="block text-sm font-medium">Description <span className="text-spruce-500 font-normal">(optional)</span><textarea className="block w-full border rounded-md px-3 py-2 mt-1 font-normal" rows={2} maxLength={500} value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label>
            <div><h3 className="font-semibold text-sm">Choose access</h3><p className="text-xs text-spruce-600 mt-1">View is read-only. Create &amp; edit allows daily work. Manage also allows archiving or deleting records. Some linked modules require CRM viewing.</p></div>
            <div className="divide-y rounded-lg border">{areas.map(a=><fieldset key={a.key} className="px-4 py-4"><legend className="sr-only">{a.label}</legend><div className="flex items-start gap-2"><a.icon className="size-4 mt-0.5 text-spruce-700"/><div><div className="text-sm font-semibold">{a.label}</div><p className="text-xs text-spruce-600 leading-relaxed mt-1">{a.description}</p></div></div><div className="grid grid-cols-2 sm:grid-cols-4 gap-1 mt-3">{a.levels.map(level=><button type="button" key={level} aria-pressed={draft.access[a.key]===level} onClick={()=>change(a.key,level)} className={`rounded-md border px-2 py-2 text-xs font-medium ${draft.access[a.key]===level?"border-spruce-700 bg-[#eaf3ed] text-spruce-950":"border-charcoal-100 hover:bg-charcoal-50 text-spruce-600"}`}>{labels[level]}</button>)}</div></fieldset>)}</div>
            <div className="rounded-lg border border-charcoal-200 bg-[#f7f8f6] p-3 flex gap-2"><LockKeyhole className="size-4 shrink-0"/><p className="text-xs leading-relaxed">Workspace administration, billing, external messaging configuration and agent deployment are protected. No record-level ownership filters are applied.</p></div>
            {error&&<p role="alert" className="text-sm text-red-700">{error}</p>}
          </div>
          <footer className="flex items-center justify-between gap-3 border-t px-6 py-4"><span className="text-xs text-spruce-600"><Check className="inline size-3"/> {describe(draft.access)}</span><div className="flex gap-2"><Button type="button" variant="outline" disabled={save.isPending} onClick={()=>setDraft(null)}>Cancel</Button><Button type="submit" disabled={save.isPending||!draft.name.trim()}>{save.isPending?"Saving…":"Save role"}</Button></div></footer>
        </form></>}
      </DrawerContent>
    </Drawer>
    <Drawer open={!!deleteTarget} onOpenChange={open=>{if(!open&&!remove.isPending)setDeleteTarget(null)}} direction="right"><DrawerContent className="w-full"><div className="p-6 space-y-4"><DrawerTitle>Delete {deleteTarget?.name}?</DrawerTitle><p className="text-sm text-spruce-600">This only removes an unassigned custom role. CRM records are not deleted.</p>{error&&<p role="alert" className="text-red-700 text-sm">{error}</p>}<div className="flex gap-2 justify-end"><Button variant="outline" onClick={()=>setDeleteTarget(null)}>Cancel</Button><Button variant="destructive" disabled={remove.isPending} onClick={()=>deleteTarget?.id&&remove.mutate(deleteTarget.id)}>Delete role</Button></div></div></DrawerContent></Drawer>
  </div>;
}
