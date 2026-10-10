"use client";

import React from "react";
import { Users as UsersIcon, ShieldCheck, UserCheck, Key } from "lucide-react";

import { Container } from "@/components/common/container";
import { DataTable } from "@/components/common/data-table/data-table";
import { UserForm } from "@/components/forms/user-form";
import { PAGINATION_DEFAULT } from "@/constants/data-table";
import { useList } from "@/hooks/common/useList";
import { useUsersListApi } from "@/hooks/http-api/users/useUserListApi";

import { columns } from "./columns";

const Users = () => {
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
    <div className="w-full flex flex-col space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-3 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
            <ShieldCheck className="size-3.5 text-spruce-600" />
            Identity & Organization Governance
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Team Directory & Access Controls
          </h1>
          <p className="text-sm text-spruce-mist mt-1 max-w-2xl font-normal leading-relaxed">
            Manage organization members, seat allocations, granular role assignments, and authentication security.
          </p>
        </div>
      </div>

      {/* Customer.io Snapshot Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Total Seats</span>
            <UsersIcon className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">{totalUsers}</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Configured memberships</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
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

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Access Tier</span>
            <Key className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Enterprise</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">Role-based permissioning</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[3px] border border-charcoal-100 shadow-2xs hover:border-spruce-700/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-500">Session Security</span>
            <ShieldCheck className="size-4 text-spruce-400" />
          </div>
          <div className="text-2xl font-semibold text-spruce-900 mt-1.5">Hardened</div>
          <div className="text-[11.5px] text-spruce-mist mt-1">JWT & CSRF shielded</div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="w-full bg-pure-white rounded-[3px] border border-charcoal-100 p-4 shadow-2xs">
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
          tableHeaderButtons={
            <div className="flex items-center">
              <UserForm id={editItemId} onClose={handleUpdateSuccess} />
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Users;
