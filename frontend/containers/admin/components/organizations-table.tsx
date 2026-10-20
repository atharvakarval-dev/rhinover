"use client";

import React, { useState } from "react";
import {
  AdminOrgItem,
  AdminQueryParams,
} from "@/services/admin/admin-service";
import { Button } from "@/components/ui/button";
import {
  Search,
  Building2,
  Users,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar,
  AlertTriangle,
  Workflow,
  ExternalLink,
} from "lucide-react";

interface OrganizationsTableProps {
  organizations: AdminOrgItem[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  onParamsChange: (params: Partial<AdminQueryParams>) => void;
  onOpenEditSubscription: (orgId: number, orgName: string, sub: any) => void;
}

export const OrganizationsTable: React.FC<OrganizationsTableProps> = ({
  organizations,
  total,
  page,
  totalPages,
  isLoading,
  onParamsChange,
  onOpenEditSubscription,
}) => {
  const [searchTerm, setSearchTerm] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onParamsChange({ search: searchTerm, page: 1 });
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "PRO":
        return (
          <span className="inline-flex items-center text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            PRO
          </span>
        );
      case "GROWTH":
        return (
          <span className="inline-flex items-center text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
            GROWTH
          </span>
        );
      case "CUSTOM":
        return (
          <span className="inline-flex items-center text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            CUSTOM
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center text-[10.5px] font-medium px-2 py-0.5 rounded-full bg-charcoal-100 text-spruce-700 border border-charcoal-200">
            FREE
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Search Toolbar */}
      <div className="flex items-center justify-between gap-3 bg-pure-white p-3.5 rounded-xl border border-charcoal-200/90 shadow-2xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-spruce-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search workspaces by name, industry, or admin..."
            className="w-full text-xs rounded-lg border border-charcoal-200 pl-9 pr-20 py-2 text-spruce-900 bg-pure-white placeholder:text-spruce-400 focus:outline-none focus:border-spruce-700 focus:ring-1 focus:ring-spruce-700"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-semibold text-spruce-700 bg-charcoal-100 rounded-md hover:bg-charcoal-200 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="text-xs text-spruce-600 font-medium">
          Showing customer organizations and team sizes
        </div>
      </div>

      {/* Organizations Table */}
      <div className="rounded-xl border border-charcoal-200/90 bg-pure-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-charcoal-200/90 bg-charcoal-50/70 text-spruce-600 font-semibold uppercase text-[10.5px] tracking-wider select-none">
                <th className="py-3 px-4">Workspace / Organization</th>
                <th className="py-3 px-4">Primary Admin / Owner</th>
                <th className="py-3 px-4">Subscription Plan</th>
                <th className="py-3 px-4">Cycle & Price</th>
                <th className="py-3 px-4">Seat Allocation</th>
                <th className="py-3 px-4">Validity / Expiry</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100 text-spruce-900">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-spruce-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="size-4 rounded-full border-2 border-spruce-700 border-t-transparent animate-spin" />
                      Loading workspaces...
                    </div>
                  </td>
                </tr>
              ) : organizations.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-spruce-500">
                    No workspaces found matching query.
                  </td>
                </tr>
              ) : (
                organizations.map((org) => {
                  const sub = org.subscription;
                  const isExpired = sub.endDate && new Date(sub.endDate) < new Date();
                  return (
                    <tr
                      key={org.id}
                      className="hover:bg-spruce-50/40 transition-colors"
                    >
                      {/* 1. Workspace Info */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-lg bg-spruce-100 text-spruce-900 flex items-center justify-center font-bold text-xs shrink-0 border border-spruce-200">
                            <Building2 className="size-4 text-spruce-700" />
                          </div>
                          <div>
                            <div className="font-semibold text-spruce-950 flex items-center gap-1.5">
                              {org.name}
                              <span className="text-[10px] text-spruce-400 font-normal">
                                #{org.id}
                              </span>
                            </div>
                            <div className="text-[11px] text-spruce-500">
                              {org.industry || "General Enterprise"} • {org.teamSize || "1-10"} team
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* 2. Admin Owner */}
                      <td className="py-3.5 px-4">
                        {org.owner ? (
                          <div className="space-y-0.5">
                            <div className="font-medium text-spruce-900">{org.owner.name}</div>
                            <div className="text-[11px] text-spruce-500 select-all">
                              {org.owner.email}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-spruce-400 italic">No admin assigned</span>
                        )}
                      </td>

                      {/* 3. Subscription Plan */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          {getPlanBadge(sub.plan)}
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.2 rounded ${
                              sub.status === "ACTIVE"
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {sub.status}
                          </span>
                        </div>
                      </td>

                      {/* 4. Cycle & Price */}
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-spruce-900">
                          ₹{sub.amountRupees}
                        </div>
                        <div className="text-[10px] text-spruce-500 uppercase">
                          {sub.billingCycle}
                        </div>
                      </td>

                      {/* 5. Seat Allocation */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 text-[11px] text-spruce-800">
                            <Users className="size-3 text-spruce-400" />
                            <span>
                              {org.membersCount} / {sub.maxUsers || 1} seats
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10.5px] text-spruce-500">
                            <Workflow className="size-3 text-spruce-400" />
                            <span>
                              {org.pipelinesCount} / {sub.maxPipelines || 1} pipelines
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 6. Validity / Expiry */}
                      <td className="py-3.5 px-4">
                        {sub.endDate ? (
                          <div className="space-y-0.5">
                            <div
                              className={`font-medium ${
                                isExpired ? "text-amber-700 font-semibold" : "text-spruce-800"
                              }`}
                            >
                              {new Date(sub.endDate).toLocaleDateString()}
                            </div>
                            <div className="text-[10px] text-spruce-500">
                              {isExpired ? "Expired" : "Active Subscription"}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-spruce-500">No Expiry (Perpetual)</span>
                        )}
                      </td>

                      {/* 7. Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px] px-2.5 text-spruce-800 hover:border-emerald-600 hover:text-emerald-700"
                          onClick={() => onOpenEditSubscription(org.id, org.name, sub)}
                        >
                          <CreditCard className="size-3 mr-1" />
                          Modify Plan
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer */}
        <div className="px-4 py-3 border-t border-charcoal-200/90 bg-charcoal-50/50 flex items-center justify-between text-xs text-spruce-600">
          <div>
            Showing <span className="font-semibold text-spruce-900">{organizations.length}</span> of{" "}
            <span className="font-semibold text-spruce-900">{total}</span> total customer workspaces
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || isLoading}
              onClick={() => onParamsChange({ page: page - 1 })}
              className="h-7 px-2 text-xs"
            >
              <ChevronLeft className="size-3.5 mr-0.5" />
              Previous
            </Button>
            <span className="font-medium text-spruce-800">
              Page {page} of {Math.max(1, totalPages)}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isLoading}
              onClick={() => onParamsChange({ page: page + 1 })}
              className="h-7 px-2 text-xs"
            >
              Next
              <ChevronRight className="size-3.5 ml-0.5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
