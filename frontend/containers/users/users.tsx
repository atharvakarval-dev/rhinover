"use client";

import React from "react";
import Link from "next/link";
import { useRoleAccess } from "@/hooks/http-api/roles/useWorkspaceRoles";
import { Users as UsersIcon, ShieldCheck, UserCheck, Key } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { UserForm } from "@/components/forms/user-form";
import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useList } from "@/hooks/common/useList";
import { useUsersListApi } from "@/hooks/http-api/users/useUserListApi";

import { columns } from "./columns";

const Users = () => {
  const access = useRoleAccess();
  const {
    data,
    listParams,
    isLoading,
    handleSearch,
    handlePaginationChange,
    handleRowActions,
    handleUpdateSuccess,
    editItemId,
  } = useList({
    initialParams: {
      skip: PAGINATION_DEFAULT.skip,
      take: PAGINATION_DEFAULT.take,
    },
    useListApi: useUsersListApi,
  });

  const totalUsers = data?.total || 0;
  const activeUsers = data?.users?.filter((u) => u.isActive)?.length || 0;

  return (
    <div className="w-full flex flex-col space-y-5">
      <PageHeader
        icon={ShieldCheck}
        title="Team Directory & Access Controls"
        badge={totalUsers}
        description="Manage organization members, seat allocations, granular role assignments, and authentication security."
        actions={access.data?.canManageRoles ? <div className="flex items-center gap-2"><Link href="/settings/roles" className="inline-flex items-center gap-1.5 px-3 py-2 border rounded text-xs font-medium"><ShieldCheck className="size-4"/> Roles &amp; access</Link><UserForm id={editItemId} onClose={handleUpdateSuccess} /></div> : undefined}
      />

      {/* Snapshot Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[6px] border border-charcoal-200/90 shadow-xs hover:border-spruce-700/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Total Seats</span>
            <UsersIcon className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">{totalUsers}</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Configured memberships</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[6px] border border-charcoal-200/90 shadow-xs hover:border-spruce-700/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Active Operators</span>
            <UserCheck className="size-4 text-verdant-500" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">{activeUsers}</div>
          <div className="text-[11.5px] text-verdant-700 mt-1 flex items-center gap-1.5 font-medium">
            <span className="size-1.5 rounded-full bg-verdant-500 shadow-[0_0_4px_#abffae]" />
            Authenticated & live
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[6px] border border-charcoal-200/90 shadow-xs hover:border-spruce-700/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Access Tier</span>
            <Key className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">{access.data?.roleName ?? "—"}</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Your workspace role</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[6px] border border-charcoal-200/90 shadow-xs hover:border-spruce-700/40 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Session Security</span>
            <ShieldCheck className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Hardened</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">JWT & CSRF shielded</div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="w-full bg-pure-white rounded-[6px] border border-charcoal-200/90 p-4 shadow-xs">
        <DataTable
          columns={columns}
          pagination={{
            skip: listParams.skip,
            take: listParams.take,
            total: data?.total || 0,
            onPaginationChange: handlePaginationChange,
          }}
          data={data?.users || []}
          loading={isLoading}
          onAction={handleRowActions}
          search={{
            enabled: true,
            onSearch: handleSearch,
            placeholder: "Search team members by name, email, or role...",
          }}
        />
      </div>
    </div>
  );
};

export default Users;
