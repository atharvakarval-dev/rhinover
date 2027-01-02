"use client";

import { CrmCsv } from "@/components/common/crm-csv";
import React, { useState } from "react";

import { useRouter } from "next/navigation";
import { Archive, RotateCcw, Users } from "lucide-react";

import { Container } from "@/components/common/container";
import { PageHeader } from "@/components/common/page-header";
import { DataTable } from "@/components/common/data-table/data-table";
import { ContactForm } from "@/components/forms/contact-form";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import { ROW_ACTIONS, PAGINATION_DEFAULT } from "@/constants/data-table";
import { ROUTES } from "@/constants/routes";
import { useList } from "@/hooks/common/useList";
import {
  useContactArchiveApi,
  useContactRestoreApi,
} from "@/hooks/http-api/contacts/useContactArchiveApi";
import { useContactsListApi } from "@/hooks/http-api/contacts/useContactsListApi";

import { columns } from "./columns";

const Contacts = () => {
  const router = useRouter();
  const [showArchived, setShowArchived] = useState(false);
  const [pendingArchive, setPendingArchive] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const { mutate: archiveContact, isPending: isArchiving } = useContactArchiveApi();
  const { mutate: restoreContact, isPending: isRestoring } = useContactRestoreApi();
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
    useListApi: useContactsListApi,
    onRowAction: (row, action) => {
      if (action === ROW_ACTIONS.VIEW) {
        router.push(ROUTES.CONTACT_DETAIL.url(row.id.toString()));
        return true;
      }
      if (action === ROW_ACTIONS.DELETE) {
        const name = `${row.firstName || ""} ${row.lastName || ""}`.trim() || row.email || `Contact #${row.id}`;
        setPendingArchive({ id: row.id, name });
        return true;
      }
    },
  });

  const { data: archivedData, isLoading: isArchivedLoading } = useContactsListApi({
    skip: 0,
    take: 50,
    filter: { archived: true },
  });

  const confirmArchive = () => {
    if (!pendingArchive) return;
    archiveContact(pendingArchive.id, {
      onSettled: () => setPendingArchive(null),
    });
  };

  return (
    <Container className="w-full h-full pb-8">
      <PageHeader
        icon={Users}
        title="Client & Partner Contacts"
        badge={
          showArchived
            ? isArchivedLoading && !archivedData
              ? "…"
              : (archivedData?.total ?? 0)
            : isLoading && !data
              ? "…"
              : (data?.total ?? 0)
        }
        description="People intelligence, communication history, and nurture touchpoints across your network."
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
                <CrmCsv resource="contacts" />
                <ContactForm id={editItemId} onClose={handleUpdateSuccess} />
              </>
            )}
          </div>
        }
      />

      {showArchived ? (
        <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-xs">
          {(archivedData?.contacts?.length ?? 0) === 0 && !isArchivedLoading ? (
            <div className="p-12 text-center">
              <h3 className="text-sm font-semibold text-spruce-900 mb-1">
                No Archived Contacts
              </h3>
              <p className="text-xs text-spruce-mist max-w-sm mx-auto">
                Archived contact records appear here so you can restore them anytime.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
                    <th className="py-2.5 px-3">Name</th>
                    <th className="py-2.5 px-3">Email</th>
                    <th className="py-2.5 px-3">Phone</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-charcoal-100">
                  {(archivedData?.contacts ?? []).map((contact) => (
                    <tr key={contact.id} className="hover:bg-charcoal-mist/40">
                      <td className="py-3 px-3 font-semibold text-spruce-900">
                        {`${contact.firstName || ""} ${contact.lastName || ""}`.trim() || "Unnamed"}
                      </td>
                      <td className="py-3 px-3 text-spruce-700">
                        {contact.email || "—"}
                      </td>
                      <td className="py-3 px-3 text-spruce-700">
                        {contact.contactNumber || "—"}
                      </td>
                      <td className="py-3 px-3 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={isRestoring}
                          onClick={() => restoreContact(contact.id)}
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
          data={data?.contacts || []}
          loading={isLoading}
          onAction={handleRowActions}
          search={{
            enabled: true,
            onSearch: handleSearch,
            placeholder: "Search contacts by name, email, phone…",
          }}
        />
      )}

      <ConfirmDialog
        open={!!pendingArchive}
        onOpenChange={(open) => {
          if (!open) setPendingArchive(null);
        }}
        title="Archive contact?"
        description={`${pendingArchive?.name ?? "This contact"} will be moved to Archived. You can restore it anytime from Contacts → Archived.`}
        confirmLabel="Archive"
        variant="default"
        isPending={isArchiving}
        onConfirm={confirmArchive}
      />
    </Container>
  );
};

export default Contacts;
