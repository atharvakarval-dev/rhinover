"use client";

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
    () => {}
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

    createOrgApi({
      name: newOrgName.trim(),
      industry: newOrgIndustry.trim() || undefined,
      teamSize: newOrgTeamSize.trim() || undefined,
      phoneNumber: "0000000000",
      website: "https://example.com",
    });
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            className="h-8 px-2.5 rounded-[4px] border border-charcoal-200/80 bg-pure-white hover:bg-cream-warm hover:border-spruce-300 text-spruce-900 transition-all flex items-center gap-2 cursor-pointer shadow-xs text-xs font-medium focus:outline-none focus:ring-1 focus:ring-spruce-400 select-none group"
          >
            <div className="size-5 rounded-[2px] bg-spruce-900 text-pure-white text-[10px] font-bold flex items-center justify-center shrink-0">
              {getOrgInitials(activeOrg?.name)}
            </div>

            <div className="flex items-center gap-1.5 min-w-0">
              <span className="truncate max-w-[120px] sm:max-w-[160px] font-semibold text-spruce-950">
                {activeOrg?.name || "Organization"}
              </span>
              <span className="size-1.5 rounded-full bg-verdant-300 shrink-0" />
            </div>

            <ChevronsUpDown className="size-3 text-spruce-400 group-hover:text-spruce-700 transition-colors ml-0.5" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuContent
          align="end"
          className="w-68 rounded-[6px] border border-charcoal-100 bg-pure-white p-1.5 shadow-lg animate-in fade-in-80"
        >
          <DropdownMenuLabel className="px-2 py-1.5 text-left">
            <span className="text-[10px] font-semibold uppercase tracking-wider text-spruce-500 block">
              Workspaces & Organizations
            </span>
            <span className="text-xs text-spruce-600 font-normal">
              Switch active organization context
            </span>
          </DropdownMenuLabel>

          <DropdownMenuSeparator className="my-1 bg-charcoal-100" />

          {/* List of User's Organizations */}
          <div className="max-h-60 overflow-y-auto space-y-0.5 py-1">
            {isLoadingOrgs ? (
              <div className="flex items-center justify-center py-4 text-xs text-spruce-500">
                <Loader2 className="size-4 animate-spin mr-2 text-spruce-600" />
                Loading organizations…
              </div>
            ) : organisations.length === 0 ? (
              <div className="py-2 px-3 text-xs text-spruce-500 text-center">
                No organizations found
              </div>
            ) : (
              organisations.map((org) => {
                const isActive = org.id === activeOrg?.id;
                const isThisSwitching = isSwitching && switchingId === org.id;

                return (
                  <DropdownMenuItem
                    key={org.id}
                    onClick={() => handleSelectOrg(org)}
                    disabled={isSwitching}
                    className={cn(
                      "flex items-center justify-between px-2.5 py-2 rounded-[4px] cursor-pointer text-xs transition-colors",
                      isActive
                        ? "bg-cream-warm border border-charcoal-200/60 font-semibold text-spruce-950"
                        : "hover:bg-charcoal-mist text-spruce-800"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={cn(
                          "size-6 rounded-[3px] text-[10px] font-bold flex items-center justify-center shrink-0 border",
                          isActive
                            ? "bg-spruce-900 text-pure-white border-spruce-900"
                            : "bg-charcoal-mist text-spruce-700 border-charcoal-200"
                        )}
                      >
                        {getOrgInitials(org.name)}
                      </div>
                      <div className="min-w-0">
                        <span className="block truncate font-medium text-spruce-950">
                          {org.name}
                        </span>
                        {org.role && (
                          <span className="text-[10px] text-spruce-500 capitalize">
                            {org.role}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-2">
                      {isThisSwitching ? (
                        <Loader2 className="size-3.5 animate-spin text-spruce-600" />
                      ) : isActive ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                          <Check className="size-2.5 stroke-[3]" />
                          Active
                        </span>
                      ) : null}
                    </div>
                  </DropdownMenuItem>
                );
              })
            )}
          </div>

          <DropdownMenuSeparator className="my-1 bg-charcoal-100" />

          {/* Quick Actions */}
          <DropdownMenuItem
            onClick={() => setIsCreateOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-spruce-700 hover:text-spruce-950 hover:bg-cream-warm cursor-pointer rounded-[4px]"
          >
            <Plus className="size-3.5 text-spruce-600" />
            <span>Create New Organization</span>
          </DropdownMenuItem>

          <DropdownMenuItem asChild>
            <Link
              href={ROUTES.SETTINGS.url}
              className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-spruce-700 hover:text-spruce-950 hover:bg-cream-warm cursor-pointer rounded-[4px]"
            >
              <Settings className="size-3.5 text-spruce-600" />
              <span>Organization Settings</span>
            </Link>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Create Organization Modal Dialog */}
      <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
        <DialogContent className="sm:max-w-md bg-pure-white border border-charcoal-200 p-6 rounded-[8px]">
          <DialogHeader>
            <div className="size-9 rounded-full bg-cream-warm border border-charcoal-100 flex items-center justify-center text-spruce-700 mb-2">
              <Building2 className="size-4.5" />
            </div>
            <DialogTitle className="text-lg font-semibold text-spruce-950">
              Create New Organization
            </DialogTitle>
            <DialogDescription className="text-xs text-spruce-mist">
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
                className="h-9 text-xs border-charcoal-200 focus-visible:ring-spruce-500"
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
                className="h-9 text-xs border-charcoal-200 focus-visible:ring-spruce-500"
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
                className="h-9 text-xs border-charcoal-200 focus-visible:ring-spruce-500"
              />
            </div>

            <DialogFooter className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateOpen(false)}
                className="rounded-full text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isCreating}
                className="rounded-full text-xs bg-spruce-900 text-pure-white hover:bg-spruce-800"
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
