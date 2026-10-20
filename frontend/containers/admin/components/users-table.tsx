"use client";

import React, { useState } from "react";
import {
  AdminUserItem,
  AdminQueryParams,
  toggleUserActiveService,
  verifyUserEmailService,
} from "@/services/admin/admin-service";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Search,
  Filter,
  CheckCircle2,
  XCircle,
  MoreHorizontal,
  Shield,
  Eye,
  Power,
  CreditCard,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Building2,
} from "lucide-react";

interface UsersTableProps {
  users: AdminUserItem[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  onParamsChange: (params: Partial<AdminQueryParams>) => void;
  onOpenUserDetail: (user: AdminUserItem) => void;
  onOpenEditSubscription: (orgId: number, orgName: string, sub: any) => void;
  onRefresh: () => void;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  total,
  page,
  totalPages,
  isLoading,
  onParamsChange,
  onOpenUserDetail,
  onOpenEditSubscription,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedPlan, setSelectedPlan] = useState<string>("ALL");
  const [selectedVerified, setSelectedVerified] = useState<string>("ALL");
  const [selectedActive, setSelectedActive] = useState<string>("ALL");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onParamsChange({ search: searchTerm, page: 1 });
  };

  const handlePlanFilter = (plan: string) => {
    setSelectedPlan(plan);
    onParamsChange({ plan: plan === "ALL" ? undefined : plan, page: 1 });
  };

  const handleVerifiedFilter = (v: string) => {
    setSelectedVerified(v);
    onParamsChange({ isVerified: v === "ALL" ? undefined : v, page: 1 });
  };

  const handleActiveFilter = (a: string) => {
    setSelectedActive(a);
    onParamsChange({ isActive: a === "ALL" ? undefined : a, page: 1 });
  };

  const handleToggleActive = async (userId: number) => {
    try {
      const res = await toggleUserActiveService(userId);
      toast.success(res.message);
      onRefresh();
    } catch {
      toast.error("Failed to update user status.");
    }
  };

  const handleVerifyEmail = async (userId: number) => {
    try {
      const res = await verifyUserEmailService(userId);
      toast.success(res.message);
      onRefresh();
    } catch {
      toast.error("Failed to verify user email.");
    }
  };

  const getPlanBadge = (plan: string) => {
    switch (plan) {
      case "PRO":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
            PRO
          </span>
        );
      case "GROWTH":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800 border border-purple-300">
            GROWTH
          </span>
        );
      case "CUSTOM":
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
            CUSTOM
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-charcoal-100 text-spruce-700 border border-charcoal-200">
            FREE
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-pure-white p-3.5 rounded-xl border border-charcoal-200/90 shadow-2xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-spruce-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search signups by name, email, phone, or workspace..."
            className="w-full text-xs rounded-lg border border-charcoal-200 pl-9 pr-20 py-2 text-spruce-900 bg-pure-white placeholder:text-spruce-400 focus:outline-none focus:border-spruce-700 focus:ring-1 focus:ring-spruce-700"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-semibold text-spruce-700 bg-charcoal-100 rounded-md hover:bg-charcoal-200 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Plan Filter */}
          <select
            value={selectedPlan}
            onChange={(e) => handlePlanFilter(e.target.value)}
            className="text-xs rounded-lg border border-charcoal-200 bg-pure-white px-2.5 py-2 text-spruce-800 focus:outline-none focus:border-spruce-700"
          >
            <option value="ALL">All Plans</option>
            <option value="FREE">Free Tier</option>
            <option value="PRO">Pro Tier</option>
            <option value="GROWTH">Growth Tier</option>
            <option value="CUSTOM">Custom Tier</option>
          </select>

          {/* Email Verified Filter */}
          <select
            value={selectedVerified}
            onChange={(e) => handleVerifiedFilter(e.target.value)}
            className="text-xs rounded-lg border border-charcoal-200 bg-pure-white px-2.5 py-2 text-spruce-800 focus:outline-none focus:border-spruce-700"
          >
            <option value="ALL">Verification: All</option>
            <option value="true">Verified Email</option>
            <option value="false">Unverified</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedActive}
            onChange={(e) => handleActiveFilter(e.target.value)}
            className="text-xs rounded-lg border border-charcoal-200 bg-pure-white px-2.5 py-2 text-spruce-800 focus:outline-none focus:border-spruce-700"
          >
            <option value="ALL">Status: All</option>
            <option value="true">Active Only</option>
            <option value="false">Deactivated</option>
          </select>
        </div>
      </div>

      {/* Users Data Table */}
      <div className="rounded-xl border border-charcoal-200/90 bg-pure-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-charcoal-200/90 bg-charcoal-50/70 text-spruce-600 font-semibold uppercase text-[10.5px] tracking-wider select-none">
                <th className="py-3 px-4">User & Contact</th>
                <th className="py-3 px-4">Workspace / Org</th>
                <th className="py-3 px-4">Subscription</th>
                <th className="py-3 px-4">Sub Status</th>
                <th className="py-3 px-4">Account Status</th>
                <th className="py-3 px-4">Signed Up At</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100 text-spruce-900">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-spruce-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="size-4 rounded-full border-2 border-spruce-700 border-t-transparent animate-spin" />
                      Loading user signups...
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-spruce-500">
                    No signups found matching current query or filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const defaultOrg = user.organizations?.find((o) => o.isDefault) || user.organizations?.[0];
                  return (
                    <tr
                      key={user.id}
                      className="hover:bg-spruce-50/40 transition-colors group cursor-pointer"
                      onClick={() => onOpenUserDetail(user)}
                    >
                      {/* 1. User & Contact */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="size-8 rounded-full bg-spruce-800 text-pure-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                            {user.firstName?.[0] || user.email?.[0] || "U"}
                          </div>
                          <div className="space-y-0.5">
                            <div className="font-semibold text-spruce-950 flex items-center gap-1.5">
                              {user.fullName}
                              <span className="text-[10px] text-spruce-400 font-normal">
                                #{user.id}
                              </span>
                            </div>
                            <div className="text-[11px] text-spruce-600 truncate max-w-[200px]">
                              {user.email}
                            </div>
                            {user.mobileNumber && (
                              <div className="text-[10.5px] text-spruce-500">
                                {user.countryCode} {user.mobileNumber}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* 2. Workspace / Org */}
                      <td className="py-3.5 px-4">
                        {defaultOrg ? (
                          <div className="space-y-0.5">
                            <div className="font-semibold text-spruce-900 flex items-center gap-1">
                              <Building2 className="size-3 text-spruce-400" />
                              <span className="truncate max-w-[150px]">{defaultOrg.name}</span>
                            </div>
                            <div className="text-[10.5px] text-spruce-500">
                              Role: <span className="font-medium text-spruce-700">{defaultOrg.role}</span>
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-spruce-400 italic">No Organization</span>
                        )}
                      </td>

                      {/* 3. Subscription Plan */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {getPlanBadge(user.primaryPlan)}
                          {defaultOrg?.subscription?.billingCycle && (
                            <div className="text-[10px] text-spruce-500">
                              {defaultOrg.subscription.billingCycle}
                            </div>
                          )}
                        </div>
                      </td>

                      {/* 4. Sub Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center text-[10.5px] font-semibold px-2 py-0.5 rounded-full border ${
                            user.primaryStatus === "ACTIVE"
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : user.primaryStatus === "TRIAL"
                              ? "bg-blue-50 text-blue-700 border-blue-200"
                              : "bg-amber-50 text-amber-700 border-amber-200"
                          }`}
                        >
                          {user.primaryStatus}
                        </span>
                        {defaultOrg?.subscription?.endDate && (
                          <div className="text-[10px] text-spruce-500 mt-1">
                            Exp: {new Date(defaultOrg.subscription.endDate).toLocaleDateString()}
                          </div>
                        )}
                      </td>

                      {/* 5. Account Status */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-1">
                          {user.isVerified ? (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-emerald-700">
                              <CheckCircle2 className="size-3 text-emerald-600" />
                              Verified
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[10.5px] font-medium text-amber-700">
                              <XCircle className="size-3 text-amber-600" />
                              Unverified
                            </span>
                          )}

                          <div>
                            <span
                              className={`text-[9.5px] uppercase font-bold px-1.5 py-0.2 rounded ${
                                user.isActive
                                  ? "bg-emerald-100 text-emerald-800"
                                  : "bg-charcoal-200 text-charcoal-700"
                              }`}
                            >
                              {user.isActive ? "Active" : "Inactive"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 6. Signed Up At */}
                      <td className="py-3.5 px-4 text-spruce-700">
                        <div className="font-medium text-[11.5px]">
                          {new Date(user.createdAt).toLocaleDateString("en-IN", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })}
                        </div>
                        <div className="text-[10px] text-spruce-400">
                          {new Date(user.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>

                      {/* 7. Actions */}
                      <td
                        className="py-3.5 px-4 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex items-center justify-end gap-1.5">
                          {defaultOrg && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-7 text-[11px] px-2.5 text-spruce-800 hover:border-emerald-600 hover:text-emerald-700"
                              title="Edit workspace subscription"
                              onClick={() =>
                                onOpenEditSubscription(
                                  defaultOrg.id,
                                  defaultOrg.name,
                                  defaultOrg.subscription,
                                )
                              }
                            >
                              <CreditCard className="size-3 mr-1" />
                              Plan
                            </Button>
                          )}

                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-[11px] px-2 text-spruce-700 hover:text-spruce-950"
                            title="Inspect user profile"
                            onClick={() => onOpenUserDetail(user)}
                          >
                            <Eye className="size-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-charcoal-200/90 bg-charcoal-50/50 flex items-center justify-between text-xs text-spruce-600">
          <div>
            Showing <span className="font-semibold text-spruce-900">{users.length}</span> of{" "}
            <span className="font-semibold text-spruce-900">{total}</span> total signups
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
