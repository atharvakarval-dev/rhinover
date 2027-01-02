"use client";

import { CrmCsv } from "@/components/common/crm-csv";
import React, { useState } from "react";

import { useRouter } from "next/navigation";
import { Archive, Building2, RotateCcw } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { CompanyForm } from "@/components/forms/company-form";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ROW_ACTIONS, PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import {
  useCompanyArchiveApi,
  useCompanyRestoreApi,
} from "@/hooks/http-api/companies/useCompanyArchiveApi";
import { useCompaniesListApi } from "@/hooks/http-api/companies/useCompanyListApi";

import { columns } from "./columns";

const Companies = () => {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const { mutate: archiveCompany, isPending: isArchiving } = useCompanyArchiveApi();
  const { mutate: restoreCompany, isPending: isRestoring } = useCompanyRestoreApi();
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
    onRowAction: (row, action) => {
      if (action === ROW_ACTIONS.VIEW) {
        router.push(ROUTES.COMPANY_DETAIL.url(row.id.toString()));
        return true;
      }
      if (action === ROW_ACTIONS.DELETE) {
        setPendingArchive({ id: row.id, name: row.name || `Company #${row.id}` });
        return true;
      }
    },
  });

  const { data: archivedData, isLoading: isArchivedLoading } = useCompaniesListApi({
    skip: 0,
    take: 50,
    filter: { archived: true },
  });

  const confirmArchive = () => {
    if (!pendingArchive) return;
    archiveCompany(pendingArchive.id, {
      onSettled: () => setPendingArchive(null),
    });
  };

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={Building2}
        title="Accounts & Organizations"
        badge={
          showArchived
            ? isArchivedLoading && !archivedData
              ? "…"
              : (archivedData?.total ?? 0)
            : isLoading && !data
              ? "…"
              : (data?.total ?? 0)
        }
        description="Directory of managed company records, account owners, and pipeline involvement."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center bg-pure-white border border-charcoal-200 p-0.5 rounded-[4px] shadow-xs h-8.5">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowArchived(false)}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer transition-colors ${
                  !showArchived
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                }`}
              >
                Active
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setShowArchived(true)}
                className={`h-7.5 px-2.5 text-xs rounded-[3px] cursor-pointer gap-1.5 transition-colors ${
                  showArchived
                    ? "bg-charcoal-100 text-spruce-950 font-semibold shadow-2xs"
                    : "text-spruce-600 hover:text-spruce-900 hover:bg-transparent"
                }`}
              >
                <Archive className="size-3" />
                Archived
              </Button>
            </div>
            {!showArchived && (
              <>
                <CrmCsv resource="companies" />
                <CompanyForm id={editItemId} onClose={handleUpdateSuccess} />
              </>
            )}
          </div>
        }
      />

      {showArchived ? (
        <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-xs">
          {(archivedData?.companies?.length ?? 0) === 0 && !isArchivedLoading ? (
            <div className="p-12 text-center">
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                No Archived Companies
              </h3>
              <p className="text-xs text-spruce-mist max-w-sm mx-auto">
                Archived company records appear here so you can restore them anytime.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                    <th className="py-2.5 px-3">Company Name</th>
                    <th className="py-2.5 px-3">Domain</th>
                    <th className="py-2.5 px-3">Owner</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {(archivedData?.companies ?? []).map((company) => (
                    <tr key={company.id} className="hover:bg-charcoal-mist/40">
                      <td className="py-3 px-3 font-semibold text-spruce-900">
                        {company.name}
                      </td>
                      <td className="py-3 px-3 text-spruce-700">
                        {company.domain || "—"}
                      </td>
                      <td className="py-3 px-3 text-spruce-700">
                        {company.owner
                          ? `${company.owner.firstName} ${company.owner.lastName || ""}`.trim()
                          : "—"}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRestoring}
                          onClick={() => restoreCompany(company.id)}
                          className="h-7 text-[11px] font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50 rounded-[2px] gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Restore
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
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
            placeholder: "Search by company name or domain…",
          }}
        />
      )}

      <ConfirmDialog
        open={!!pendingArchive}
        onOpenChange={(open) => {
          if (!open) setPendingArchive(null);
        }}
        title="Archive company?"
        description={`${pendingArchive?.name ?? "This company"} will be moved to Archived. You can restore it anytime from Companies → Archived.`}
        confirmLabel="Archive"
        variant="default"
        isPending={isArchiving}
        onConfirm={confirmArchive}
      />
    </Container>
  );
};

export default Companies;
