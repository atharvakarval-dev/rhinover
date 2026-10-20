"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  AdminOverviewResponse,
  AdminUserItem,
  AdminOrgItem,
  AdminPaymentItem,
  AdminQueryParams,
  getAdminOverviewService,
  getAdminUsersService,
  getAdminOrganizationsService,
  getAdminPaymentsService,
} from "@/services/admin/admin-service";
import { OverviewCards } from "./components/overview-cards";
import { UsersTable } from "./components/users-table";
import { OrganizationsTable } from "./components/organizations-table";
import { PaymentsTable } from "./components/payments-table";
import { EditSubscriptionModal } from "./components/edit-subscription-modal";
import { UserDetailModal } from "./components/user-detail-modal";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  ShieldCheck,
  Users,
  Building2,
  CreditCard,
  RefreshCw,
  Download,
  Sparkles,
} from "lucide-react";

export const AdminPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"users" | "organizations" | "payments">("users");

  // Overview Data
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [isOverviewLoading, setIsOverviewLoading] = useState(true);

  // Users State
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [usersTotal, setUsersTotal] = useState(0);
  const [usersPage, setUsersPage] = useState(1);
  const [usersTotalPages, setUsersTotalPages] = useState(1);
  const [isUsersLoading, setIsUsersLoading] = useState(true);
  const [usersParams, setUsersParams] = useState<AdminQueryParams>({
    page: 1,
    limit: 25,
  });

  // Organizations State
  const [organizations, setOrganizations] = useState<AdminOrgItem[]>([]);
  const [orgsTotal, setOrgsTotal] = useState(0);
  const [orgsPage, setOrgsPage] = useState(1);
  const [orgsTotalPages, setOrgsTotalPages] = useState(1);
  const [isOrgsLoading, setIsOrgsLoading] = useState(true);
  const [orgsParams, setOrgsParams] = useState<AdminQueryParams>({
    page: 1,
    limit: 25,
  });

  // Payments State
  const [payments, setPayments] = useState<AdminPaymentItem[]>([]);
  const [paymentsTotal, setPaymentsTotal] = useState(0);
  const [paymentsPage, setPaymentsPage] = useState(1);
  const [paymentsTotalPages, setPaymentsTotalPages] = useState(1);
  const [isPaymentsLoading, setIsPaymentsLoading] = useState(true);
  const [paymentsParams, setPaymentsParams] = useState<AdminQueryParams>({
    page: 1,
    limit: 25,
  });

  // Modals state
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [isUserDetailOpen, setIsUserDetailOpen] = useState(false);

  const [editSubModalState, setEditSubModalState] = useState<{
    isOpen: boolean;
    orgId: number | null;
    orgName: string;
    subscription?: any;
  }>({
    isOpen: false,
    orgId: null,
    orgName: "",
  });

  // Load Overview Data
  const fetchOverview = useCallback(async () => {
    try {
      setIsOverviewLoading(true);
      const data = await getAdminOverviewService();
      setOverview(data);
    } catch {
      // Handled by api service toast
    } finally {
      setIsOverviewLoading(false);
    }
  }, []);

  // Load Users Data
  const fetchUsers = useCallback(async () => {
    try {
      setIsUsersLoading(true);
      const data = await getAdminUsersService(usersParams);
      setUsers(data.users || []);
      setUsersTotal(data.pagination?.total || 0);
      setUsersPage(data.pagination?.page || 1);
      setUsersTotalPages(data.pagination?.totalPages || 1);
    } catch {
      // Handled
    } finally {
      setIsUsersLoading(false);
    }
  }, [usersParams]);

  // Load Organizations Data
  const fetchOrganizations = useCallback(async () => {
    try {
      setIsOrgsLoading(true);
      const data = await getAdminOrganizationsService(orgsParams);
      setOrganizations(data.organizations || []);
      setOrgsTotal(data.pagination?.total || 0);
      setOrgsPage(data.pagination?.page || 1);
      setOrgsTotalPages(data.pagination?.totalPages || 1);
    } catch {
      // Handled
    } finally {
      setIsOrgsLoading(false);
    }
  }, [orgsParams]);

  // Load Payments Data
  const fetchPayments = useCallback(async () => {
    try {
      setIsPaymentsLoading(true);
      const data = await getAdminPaymentsService(paymentsParams);
      setPayments(data.orders || []);
      setPaymentsTotal(data.pagination?.total || 0);
      setPaymentsPage(data.pagination?.page || 1);
      setPaymentsTotalPages(data.pagination?.totalPages || 1);
    } catch {
      // Handled
    } finally {
      setIsPaymentsLoading(false);
    }
  }, [paymentsParams]);

  // Initial and reactive effects
  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  useEffect(() => {
    if (activeTab === "users") {
      fetchUsers();
    } else if (activeTab === "organizations") {
      fetchOrganizations();
    } else if (activeTab === "payments") {
      fetchPayments();
    }
  }, [activeTab, fetchUsers, fetchOrganizations, fetchPayments]);

  const handleRefreshAll = () => {
    fetchOverview();
    if (activeTab === "users") fetchUsers();
    if (activeTab === "organizations") fetchOrganizations();
    if (activeTab === "payments") fetchPayments();
    toast.success("Telemetry refreshed.");
  };

  const handleExportData = () => {
    if (activeTab === "users") {
      const csv = [
        ["ID", "Name", "Email", "Phone", "Organization", "Plan", "Status", "Verified", "Active", "Created At"],
        ...users.map((u) => [
          u.id,
          `"${u.fullName}"`,
          u.email,
          `${u.countryCode} ${u.mobileNumber || ""}`,
          `"${u.primaryOrganization}"`,
          u.primaryPlan,
          u.primaryStatus,
          u.isVerified ? "YES" : "NO",
          u.isActive ? "YES" : "NO",
          u.createdAt,
        ]),
      ]
        .map((row) => row.join(","))
        .join("\n");

      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `rhinover_signups_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("Signups exported to CSV.");
    } else {
      toast.info("Switch to Users tab to export signup directory.");
    }
  };

  const openEditSubModal = (orgId: number, orgName: string, sub: any) => {
    setEditSubModalState({
      isOpen: true,
      orgId,
      orgName,
      subscription: sub,
    });
  };

  const openUserDetailModal = (user: AdminUserItem) => {
    setSelectedUser(user);
    setIsUserDetailOpen(true);
  };

  return (
    <div className="w-full flex flex-col space-y-6">
      {/* Platform Admin Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-charcoal-200/80">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold uppercase tracking-wider bg-spruce-950 text-verdant-300 border border-verdant-400/40 shadow-xs">
              <ShieldCheck className="size-3 text-verdant-300" />
              Platform Superadmin
            </span>
            <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[11px] text-spruce-500 font-medium">Live Telemetry</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-spruce-950 sm:text-3xl">
            Admin Console
          </h1>
          <p className="text-xs text-spruce-600 max-w-2xl">
            Real-time registry of all customer signups, workspace organizations, active subscription plans, and financial settlements.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportData}
            className="text-xs h-8 px-3 text-spruce-800"
          >
            <Download className="size-3.5 mr-1.5" />
            Export CSV
          </Button>
          <Button
            variant="verdant"
            size="sm"
            onClick={handleRefreshAll}
            className="text-xs h-8 px-3.5"
          >
            <RefreshCw className="size-3.5 mr-1.5" />
            Refresh
          </Button>
        </div>
      </div>

      {/* KPI Overview Metric Cards */}
      <OverviewCards data={overview} isLoading={isOverviewLoading} />

      {/* Section Tabs */}
      <div className="flex items-center gap-2 border-b border-charcoal-200/90 pt-2">
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "users"
              ? "border-spruce-950 text-spruce-950 font-bold"
              : "border-transparent text-spruce-600 hover:text-spruce-950 hover:border-charcoal-300"
          }`}
        >
          <Users className="size-4" />
          <span>Users & Signups</span>
          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-charcoal-100 text-spruce-700">
            {overview?.users.total ?? usersTotal}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("organizations")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "organizations"
              ? "border-spruce-950 text-spruce-950 font-bold"
              : "border-transparent text-spruce-600 hover:text-spruce-950 hover:border-charcoal-300"
          }`}
        >
          <Building2 className="size-4" />
          <span>Workspaces & Subscriptions</span>
          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-charcoal-100 text-spruce-700">
            {overview?.organizations.total ?? orgsTotal}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
            activeTab === "payments"
              ? "border-spruce-950 text-spruce-950 font-bold"
              : "border-transparent text-spruce-600 hover:text-spruce-950 hover:border-charcoal-300"
          }`}
        >
          <CreditCard className="size-4" />
          <span>Payment Transactions</span>
          <span className="text-[10px] font-bold px-1.5 py-0.2 rounded-full bg-charcoal-100 text-spruce-700">
            {overview?.financials.totalOrders ?? paymentsTotal}
          </span>
        </button>
      </div>

      {/* Tab Panels */}
      {activeTab === "users" && (
        <UsersTable
          users={users}
          total={usersTotal}
          page={usersPage}
          totalPages={usersTotalPages}
          isLoading={isUsersLoading}
          onParamsChange={(p) => setUsersParams((prev) => ({ ...prev, ...p }))}
          onOpenUserDetail={openUserDetailModal}
          onOpenEditSubscription={openEditSubModal}
          onRefresh={fetchUsers}
        />
      )}

      {activeTab === "organizations" && (
        <OrganizationsTable
          organizations={organizations}
          total={orgsTotal}
          page={orgsPage}
          totalPages={orgsTotalPages}
          isLoading={isOrgsLoading}
          onParamsChange={(p) => setOrgsParams((prev) => ({ ...prev, ...p }))}
          onOpenEditSubscription={openEditSubModal}
        />
      )}

      {activeTab === "payments" && (
        <PaymentsTable
          orders={payments}
          total={paymentsTotal}
          page={paymentsPage}
          totalPages={paymentsTotalPages}
          isLoading={isPaymentsLoading}
          onParamsChange={(p) => setPaymentsParams((prev) => ({ ...prev, ...p }))}
          onRefresh={fetchPayments}
        />
      )}

      {/* Edit Subscription Modal */}
      {editSubModalState.isOpen && (
        <EditSubscriptionModal
          isOpen={editSubModalState.isOpen}
          onClose={() =>
            setEditSubModalState({ isOpen: false, orgId: null, orgName: "" })
          }
          organizationId={editSubModalState.orgId}
          organizationName={editSubModalState.orgName}
          currentSubscription={editSubModalState.subscription}
          onSuccess={() => {
            fetchOverview();
            if (activeTab === "users") fetchUsers();
            if (activeTab === "organizations") fetchOrganizations();
          }}
        />
      )}

      {/* User Detail Modal */}
      {isUserDetailOpen && (
        <UserDetailModal
          user={selectedUser}
          isOpen={isUserDetailOpen}
          onClose={() => setIsUserDetailOpen(false)}
          onRefresh={() => {
            fetchUsers();
            fetchOverview();
          }}
          onOpenEditSubscription={openEditSubModal}
        />
      )}
    </div>
  );
};
