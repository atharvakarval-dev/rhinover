"use client";

import { TEAM_SIZE } from "@/lib/input-patterns";
import React, { useMemo, useState } from "react";
import {
  Building2,
  Check,
  ChevronsUpDown,
  Loader2,
  Plus,
  Settings,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useOrganization } from "@/hooks/use-organization";
import { useUserOrganisationsApi, UserOrganisation } from "@/hooks/http-api/organisation/useUserOrganisationsApi";
import { useCurrentUserDetailsApi } from "@/hooks/http-api/users/useCurrentUserDetailsFetchApi";
import { useSwitchOrganizationApi } from "@/hooks/http-api/auth/useSwitchOrganizationApi";
import { useCreateOrganizationApi } from "@/hooks/http-api/organisation/useOrganizationManagementApi";
import { setAuthToken, setOrganisationDetail } from "@/store/local-storage";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";

const getOrgInitials = (name?: string) => {
  if (!name) return "O";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return name.slice(0, 2).toUpperCase();
};

export function OrganizationSwitcher() {
  const { organization, switchOrganization } = useOrganization();
  const { data: userOrgsResponse, isLoading: isLoadingOrgs } = useUserOrganisationsApi();
  const { data: currentUserData } = useCurrentUserDetailsApi();

  const [switchingId, setSwitchingId] = useState<number | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgIndustry, setNewOrgIndustry] = useState("");
  const [newOrgTeamSize, setNewOrgTeamSize] = useState("");

  // Extract list of organizations from API responses
  const organisations: UserOrganisation[] = useMemo(() => {
    // Check userOrganisations API response first
    const list = Array.isArray(userOrgsResponse)
      ? userOrgsResponse
      : (userOrgsResponse as any)?.data;

    if (Array.isArray(list) && list.length > 0) {
      return list;
    }

    // Fallback to currentUserData.organizations
    if (currentUserData?.organizations && currentUserData.organizations.length > 0) {
      return currentUserData.organizations.map((org) => ({
        id: org.id,
        name: org.name,
      }));
    }

    return [];
  }, [userOrgsResponse, currentUserData]);

  // Active organization details
  const activeOrg = useMemo(() => {
    if (organization?.id) {
      const match = organisations.find((o) => o.id === organization.id);
      if (match) return match;
      return { id: organization.id, name: organization.name };
    }
    if (organisations.length > 0) {
      return organisations[0];
    }
    return null;
  }, [organization, organisations]);

  // Auto-initialize organization in local storage if not set
  React.useEffect(() => {
    if (!organization && activeOrg) {
      setOrganisationDetail({ id: activeOrg.id, name: activeOrg.name });
    }
  }, [organization, activeOrg]);

  const { mutate: switchOrgApi, isPending: isSwitching } = useSwitchOrganizationApi(
    () => { }
  );

  const { mutate: createOrgApi, isPending: isCreating } = useCreateOrganizationApi(
    (response: any) => {
      const token = response?.token || response?.data?.token;
      const created = response?.organization || response?.data?.organization || response?.data;
      if (token) {
        setAuthToken(token);
      }
      if (created?.id && created?.name) {
        setOrganisationDetail({ id: created.id, name: created.name });
      }
      toast.success(`Organization "${newOrgName}" created!`);
      setIsCreateOpen(false);
      setNewOrgName("");
      window.location.reload();
    }
  );

  const handleSelectOrg = (targetOrg: UserOrganisation) => {
    if (targetOrg.id === activeOrg?.id) {
      return; // Already active
    }

    setSwitchingId(targetOrg.id);

    switchOrgApi(
      { organizationId: targetOrg.id },
      {
        onSuccess: (res: any) => {
          const token = res?.token || res?.data?.token;
          if (token) {
            setAuthToken(token);
          }
          setOrganisationDetail({ id: targetOrg.id, name: targetOrg.name });
          switchOrganization({ id: targetOrg.id, name: targetOrg.name });
          toast.success(`Switched to ${targetOrg.name}`);
          window.location.reload();
        },
        onError: () => {
          toast.error("Failed to switch organization. Please try again.");
          setSwitchingId(null);
        },
      }
    );
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) {
      toast.error("Please enter an organization name");
      return;
    }

    if (newOrgTeamSize.trim() && !TEAM_SIZE.test(newOrgTeamSize.trim())) {
      toast.error("Enter a team size such as 5 or 1-10.");
      return;
    }
    createOrgApi({
      name: newOrgName.trim(),
      industry: newOrgIndustry.trim() || undefined,
      teamSize: newOrgTeamSize.trim() || undefined,
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="h-8.5 px-2.5 rounded-[6px] border border-charcoal-200/90 bg-pure-white hover:bg-spruce-50/50 hover:border-spruce-400/80 text-spruce-900 transition-all flex items-center gap-2 cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.03)] text-xs font-medium focus:outline-none focus:ring-2 focus:ring-spruce-500/20 select-none group"
          >
            {/* Monogram / Avatar with premium gradient */}
            <div className="size-5 rounded-[4px] bg-gradient-to-br from-spruce-900 via-spruce-950 to-spruce-800 text-pure-white text-[10px] font-bold tracking-wider flex items-center justify-center shrink-0 shadow-xs ring-1 ring-black/10">
              {getOrgInitials(activeOrg?.name)}
            </div>

            {/* Organization Name + Status indicator */}
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="truncate max-w-[125px] sm:max-w-[160px] font-semibold text-spruce-950 text-xs tracking-tight">
                {activeOrg?.name || "Organization"}
              </span>
              <span className="relative flex size-1.5 shrink-0">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
            </div>

            <ChevronsUpDown className="size-3 text-spruce-400 group-hover:text-spruce-700 transition-colors ml-0.5 shrink-0" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-72 sm:w-76 rounded-[8px] border border-charcoal-200/90 bg-pure-white p-1.5 shadow-[0_12px_32px_-4px_rgba(16,24,40,0.12),0_4px_12px_-2px_rgba(16,24,40,0.06)] animate-in fade-in-80 zoom-in-95 duration-100"
        >
          {/* Header Section */}
          <div className="px-2.5 py-1.5 flex items-center justify-between">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-spruce-400">
              Workspaces
            </span>
            {organisations.length > 0 && (
              <span className="text-[10px] font-medium text-spruce-500 bg-charcoal-mist/70 px-1.5 py-0.5 rounded-[4px] border border-charcoal-200/50">
                {organisations.length} {organisations.length === 1 ? "organization" : "organizations"}
              </span>
            )}
          </div>

          <div className="my-1 h-px bg-charcoal-100/80" />

          {/* List of User's Organizations */}
          <div className="max-h-64 overflow-y-auto space-y-1 p-0.5">
            {isLoadingOrgs ? (
              <div className="flex items-center justify-center py-5 text-xs text-spruce-500">
                <Loader2 className="size-4 animate-spin mr-2 text-spruce-600" />
                Loading workspaces…
              </div>
            ) : organisations.length === 0 ? (
              <div className="py-3 px-3 text-xs text-spruce-500 text-center">
                No organizations found
              </div>
            ) : (
              organisations.map((org) => {
                const isActive = org.id === activeOrg?.id;
                const isThisSwitching = isSwitching && switchingId === org.id;

                return (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => handleSelectOrg(org)}
                    disabled={isSwitching}
                    className={cn(
                      "w-full flex items-center justify-between p-2 rounded-[6px] text-left transition-all group/item cursor-pointer",
                      isActive
                        ? "bg-spruce-900/[0.04] border border-spruce-900/15 text-spruce-950"
                        : "hover:bg-charcoal-mist/60 text-spruce-800 border border-transparent"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Org Monogram */}
                      <div
                        className={cn(
                          "size-7 rounded-[5px] text-[11px] font-bold flex items-center justify-center shrink-0 transition-all",
                          isActive
                            ? "bg-gradient-to-br from-spruce-900 to-spruce-950 text-pure-white shadow-xs ring-1 ring-black/10"
                            : "bg-charcoal-mist text-spruce-700 border border-charcoal-200/70 group-hover/item:border-spruce-300 group-hover/item:text-spruce-950"
                        )}
                      >
                        {getOrgInitials(org.name)}
                      </div>

                      {/* Org Details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={cn(
                              "truncate text-xs font-semibold",
                              isActive
                                ? "text-spruce-950"
                                : "text-spruce-800 group-hover/item:text-spruce-950"
                            )}
                          >
                            {org.name}
                          </span>
                          {isActive && (
                            <span className="size-1.5 rounded-full bg-emerald-500 shrink-0" />
                          )}
                        </div>
                        <div className="text-[10px] text-spruce-400 group-hover/item:text-spruce-500 flex items-center gap-1">
                          <span>{org.role ? org.role.toLowerCase() : "Workspace"}</span>
                          {isActive && (
                            <>
                              <span>•</span>
                              <span className="text-emerald-600 font-medium">Current</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Status */}
                    <div className="flex items-center shrink-0 ml-2">
                      {isThisSwitching ? (
                        <Loader2 className="size-3.5 animate-spin text-spruce-600" />
                      ) : isActive ? (
                        <div className="size-5 rounded-full bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shadow-xs">
                          <Check className="size-2.5 stroke-[3]" />
                        </div>
                      ) : (
                        <span className="text-[10px] text-spruce-400 opacity-0 group-hover/item:opacity-100 transition-opacity font-medium">
                          Switch
                        </span>
                      )}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="my-1 h-px bg-charcoal-100/80" />

          {/* Quick Actions */}
          <div className="space-y-0.5 pt-0.5">
            <button
              type="button"
              onClick={() => setIsCreateOpen(true)}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 text-xs text-spruce-700 hover:text-spruce-950 hover:bg-spruce-50/60 cursor-pointer rounded-[5px] transition-colors group/btn"
            >
              <div className="size-5.5 rounded-[4px] bg-charcoal-100/70 border border-charcoal-200/60 text-spruce-600 group-hover/btn:bg-spruce-900 group-hover/btn:text-pure-white group-hover/btn:border-spruce-900 flex items-center justify-center transition-all shrink-0">
                <Plus className="size-3" />
              </div>
              <span className="font-medium text-xs">Create New Organization</span>
            </button>

            <Link
              href={ROUTES.SETTINGS.url}
              className="w-full flex items-center gap-2.5 px-2 py-1.5 text-xs text-spruce-700 hover:text-spruce-950 hover:bg-spruce-50/60 cursor-pointer rounded-[5px] transition-colors group/btn"
            >
              <div className="size-5.5 rounded-[4px] bg-charcoal-100/70 border border-charcoal-200/60 text-spruce-600 group-hover/btn:bg-spruce-900 group-hover/btn:text-pure-white group-hover/btn:border-spruce-900 flex items-center justify-center transition-all shrink-0">
                <Settings className="size-3" />
              </div>
              <span className="font-medium text-xs">Organization Settings</span>
            </Link>
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Organization Modal Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md bg-pure-white border border-charcoal-200/90 p-6 rounded-[8px] shadow-xl">
          <DialogHeader>
            <div className="size-9 rounded-[6px] bg-spruce-900/5 border border-spruce-900/10 flex items-center justify-center text-spruce-900 mb-2">
              <Building2 className="size-5 text-spruce-800" />
            </div>
            <DialogTitle className="text-base font-semibold text-spruce-950">
              Create New Organization
            </DialogTitle>
            <DialogDescription className="text-xs text-spruce-500">
              Create a dedicated workspace to manage separate teams, pipelines, and deals.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateSubmit} className="space-y-4 pt-2">
            <div>
              <label
                htmlFor="org-name"
                className="block text-xs font-semibold text-spruce-900 mb-1"
              >
                Organization Name *
              </label>
              <Input
                id="org-name"
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                placeholder="e.g. Acme Corp, Alpha Sales"
                required
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            <div>
              <label
                htmlFor="org-industry"
                className="block text-xs font-semibold text-spruce-900 mb-1"
              >
                Industry (Optional)
              </label>
              <Input
                id="org-industry"
                value={newOrgIndustry}
                onChange={(e) => setNewOrgIndustry(e.target.value)}
                placeholder="e.g. SaaS, Healthcare, Finance"
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            <div>
              <label
                htmlFor="org-team-size"
                className="block text-xs font-semibold text-spruce-900 mb-1"
              >
                Team Size (Optional)
              </label>
              <Input
                id="org-team-size"
                value={newOrgTeamSize}
                onChange={(e) => setNewOrgTeamSize(e.target.value)}
                placeholder="e.g. 1-10, 11-50, 50+"
                className="h-9 text-xs rounded-[4px] border-charcoal-200 focus-visible:ring-1 focus-visible:ring-spruce-500"
              />
            </div>

            <DialogFooter className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-[4px] text-xs h-8 border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isCreating}
                className="rounded-[4px] text-xs h-8 bg-spruce-900 text-pure-white hover:bg-spruce-950 shadow-xs"
              >
                {isCreating ? (
                  <>
                    <Loader2 className="size-3 animate-spin mr-1.5" />
                    Creating…
                  </>
                ) : (
                  "Create Organization"
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default OrganizationSwitcher;
