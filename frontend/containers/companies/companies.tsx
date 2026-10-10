"use client";

import React from "react";

import { useRouter } from "next/navigation";

import { Container } from "@/components/common/container";
import { DataTable } from "@/components/common/data-table/data-table";
import { CompanyForm } from "@/components/forms/company-form";
import { ROW_ACTIONS, PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import { useCompanyArchiveApi } from "@/hooks/http-api/companies/useCompanyArchiveApi";
import { useCompaniesListApi } from "@/hooks/http-api/companies/useCompanyListApi";

import { columns } from "./columns";

const Companies = () => {
  const router = useRouter();
  const { mutate: archiveCompany } = useCompanyArchiveApi();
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
    useListApi: useCompaniesListApi,
    onRowAction: (data, action) => {
      if (action === ROW_ACTIONS.VIEW) {
        router.push(ROUTES.COMPANY_DETAIL.url(data.id.toString()));
        return true;
      }
      if (action === ROW_ACTIONS.DELETE) {
        archiveCompany(data.id);
        return true;
      }
    },
  });

  return (
    <Container className="w-full h-full pb-8">
      {/* Page Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-[475] tracking-tight text-spruce-900 leading-tight">
            Accounts & <span className="text-[#863d1c]">Organizations</span>
          </h1>
          <p className="text-xs sm:text-sm font-[475] text-spruce-mist mt-1">
            Directory of managed company records, account owners, and pipeline involvement.
          </p>
        </div>
      </div>

      <DataTable
        columns={columns}
        pagination={{
          skip: listParams.skip,
          take: listParams.take,
          total: data?.total || 0,
          onPaginationChange: handlePaginationChange,
        }}
        data={data?.companies || []}
        loading={isLoading}
        onAction={handleRowActions}
        search={{
          enabled: true,
          onSearch: handleSearch,
          placeholder: "Search companies by name…",
        }}
        tableHeaderButtons={
          <div className="flex items-center">
            <CompanyForm id={editItemId} onClose={handleUpdateSuccess} />
          </div>
        }
      />
    </Container>
  );
};

export default Companies;
