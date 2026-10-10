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
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-spruce-mist text-spruce-800 border border-spruce-200 mb-2">
            <ShieldCheck className="w-3 h-3 text-spruce-700" />
            Identity & Organization Governance
          </div>
          <h1 className="text-3xl lg:text-4xl font-normal tracking-tight text-spruce-950 font-display">
            Team <span className="text-[#863d1c]">Directory</span> & Access <span className="text-[#123a88]">Controls</span>
          </h1>
          <p className="text-sm text-spruce-800/70 mt-1 max-w-2xl font-light leading-relaxed">
            Manage organization members, seat allocations, granular role assignments, and authentication security.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <UserForm id={editItemId} onClose={handleUpdateSuccess} />
        </div>
      </div>

      {/* Customer.io Snapshot Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Total Seats</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">{totalUsers}</div>
          <div className="text-[11px] text-spruce-700 mt-1">Configured memberships</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Active Operators</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">{activeUsers}</div>
          <div className="text-[11px] text-verdant-700 mt-1 flex items-center gap-1 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-verdant-500"></span>
            Authenticated & live
          </div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Access Tier</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Enterprise RBAC</div>
          <div className="text-[11px] text-spruce-700 mt-1">Role-based permissioning</div>
        </div>

        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:shadow-[0_0_0_2px_#abffae]">
          <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Session Security</div>
          <div className="text-2xl font-normal text-spruce-950 mt-1 font-display">Hardened</div>
          <div className="text-[11px] text-spruce-700 mt-1">JWT & CSRF shielded</div>
        </div>
      </div>

      {/* Main Data Table */}
      <div className="w-full bg-pure-white rounded-[2px] border border-charcoal-100 p-4">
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
            <div className="flex">
              <UserForm id={editItemId} onClose={handleUpdateSuccess} />
            </div>
          }
        />
      </div>
    </div>
  );
};

export default Users;
