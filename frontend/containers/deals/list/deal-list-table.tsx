"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  Calendar,
  Eye,
  MoreHorizontal,
  Archive,
  AlertTriangle,
  TrendingUp,
  Percent,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";

import { DealType } from "@/services/deals/ideals-service";
import { ClosedLostModal } from "@/components/modals/closed-lost-modal";
import { ConfirmDialog } from "@/components/common/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useDealArchiveApi,
  useRestoreDealApi,
} from "@/hooks/http-api/deals/useDealArchiveApi";
import { useDealUpdateApi } from "@/hooks/http-api/deals/useDealUpdateApi";
import { formatAmount } from "@/utils/currency";
import { ROUTES } from "@/constants/routes";
import { useQueryClient } from "@tanstack/react-query";

export interface DealListTableProps {
  deals: DealType[];
  isLoading?: boolean;
  visibleColumns?: string[];
  isArchivedView?: boolean;
}

export const DealListTable: React.FC<DealListTableProps> = ({
  deals,
  isLoading,
  visibleColumns,
  isArchivedView = false,
}) => {
  const queryClient = useQueryClient();
  const [lostDeal, setLostDeal] = useState<DealType | null>(null);
  const [pendingArchive, setPendingArchive] = useState<DealType | null>(null);

  const shouldShow = (colId: string) =>
    !visibleColumns || visibleColumns.length === 0 || visibleColumns.includes(colId);

  const { mutate: archiveDeal, isPending: isArchiving } = useDealArchiveApi();
  const { mutate: restoreDeal, isPending: isRestoring } = useRestoreDealApi();

  const { mutate: updateDeal, isPending: isUpdating } = useDealUpdateApi({
    enableStageDealsReload: true,
  });

  const handleArchive = (id: number) => {
    const match = deals.find((d) => d.id === id);
    setPendingArchive(match ?? ({ id, name: `Deal #${id}` } as DealType));
  };

  const handleConfirmLost = ({
    closedLostReason,
    closedLostNotes,
  }: {
    closedLostReason: string;
    closedLostNotes?: string;
  }) => {
    if (!lostDeal) return;
    updateDeal(
      {
        id: lostDeal.id,
        closedLostReason,
        closedLostNotes,
      },
      {
        onSuccess: () => {
          toast.success("Deal updated with loss analytics");
          queryClient.invalidateQueries({ queryKey: ["deals-list"] });
          setLostDeal(null);
        },
      }
    );
  };

  if (deals.length === 0 && !isLoading) {
    return (
      <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-12 text-center">
        <h3 className="text-sm font-semibold text-spruce-900 mb-1">
          No Deals Found
        </h3>
        <p className="text-xs text-spruce-mist max-w-sm mx-auto mb-4">
          There are no deals matching your current search or pipeline filters.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-pure-white border border-charcoal-100 rounded-[2px] overflow-hidden shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-charcoal-mist border-b border-charcoal-100 text-[11px] font-semibold text-spruce-mist uppercase tracking-wider">
              {shouldShow("name") && <th className="py-2.5 px-3">Deal Opportunity</th>}
              {shouldShow("stage") && <th className="py-2.5 px-3">Stage</th>}
              {shouldShow("amount") && <th className="py-2.5 px-3">Amount</th>}
              {shouldShow("probability") && <th className="py-2.5 px-3">Prob / Expected</th>}
              {shouldShow("closeDate") && <th className="py-2.5 px-3">Close Date</th>}
              {shouldShow("company") && <th className="py-2.5 px-3">Company</th>}
              {shouldShow("contact") && <th className="py-2.5 px-3">Contact</th>}
              {shouldShow("owner") && <th className="py-2.5 px-3">Owner</th>}
              <th className="py-2.5 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100">
            {isLoading && deals.length === 0 && (
              <tr>
                <td colSpan={9} className="py-12 px-3 text-center text-xs text-spruce-mist">
                  Loading deals…
                </td>
              </tr>
            )}
            {deals.map((deal) => {
              const primaryCompany = deal.companies?.[0]?.name;
              const primaryContact = deal.contacts?.[0]
                ? `${deal.contacts[0].firstName} ${deal.contacts[0].lastName || ""}`
                : null;
              const isLost =
                deal.closedLostReason ||
                deal.stage?.name?.toLowerCase().includes("lost");

              const prob = deal.probability ?? 100;
              const expectedVal =
                deal.expectedDealValue ??
                Math.round(((deal.amount * prob) / 100) * 100) / 100;

              return (
                <tr
                  key={deal.id}
                  className="hover:bg-charcoal-mist/40 transition-colors group"
                >
                  {/* Deal Name */}
                  {shouldShow("name") && (
                    <td className="py-3 px-3">
                      <div className="flex flex-col">
                        <Link
                          href={`${ROUTES.DEALS.url}/${deal.id}`}
                          className="font-semibold text-spruce-950 hover:text-spruce-700 transition-colors line-clamp-1"
                        >
                          {deal.name}
                        </Link>
                        <div className="flex items-center gap-1.5 mt-0.5 text-[10px] text-spruce-mist">
                          <span>#{deal.id}</span>
                          {deal.priority && (
                            <span
                              className={`px-1 rounded uppercase tracking-wider text-[9px] font-semibold ${
                                deal.priority === "high"
                                  ? "bg-rose-50 text-rose-700"
                                  : deal.priority === "medium"
                                  ? "bg-amber-50 text-amber-700"
                                  : "bg-emerald-50 text-emerald-700"
                              }`}
                            >
                              {deal.priority}
                            </span>
                          )}
                          {deal.closedLostReason && (
                            <span className="px-1.5 py-0.2 rounded bg-rose-100 text-rose-800 text-[9px] font-semibold flex items-center gap-0.5">
                              <AlertTriangle className="size-2.5" />
                              {deal.closedLostReason}
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                  )}

                  {/* Stage */}
                  {shouldShow("stage") && (
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-[2px] text-[10px] font-semibold border ${
                          isLost
                            ? "bg-rose-50 text-rose-700 border-rose-200"
                            : "bg-spruce-mist/10 text-spruce-900 border-charcoal-200"
                        }`}
                      >
                        {deal.closedLostReason ? "Closed lost" : deal.stage?.name || "Unknown stage"}
                      </span>
                    </td>
                  )}

                  {/* Amount */}
                  {shouldShow("amount") && (
                    <td className="py-3 px-3 font-semibold text-spruce-900">
                      {formatAmount(deal.amount || 0, deal.currency || "USD")}
                    </td>
                  )}

                  {/* Probability & Expected Value */}
                  {shouldShow("probability") && (
                    <td className="py-3 px-3">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1 text-[11px] font-medium text-spruce-800">
                          <TrendingUp className="size-3 text-emerald-600" />
                          <span>
                            {formatAmount(expectedVal, deal.currency || "USD")}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 mt-0.5 text-[10px] text-spruce-mist">
                          <Percent className="size-2.5" />
                          <span>{prob}% probability</span>
                        </div>
                      </div>
                    </td>
                  )}

                  {/* Close Date */}
                  {shouldShow("closeDate") && (
                    <td className="py-3 px-3 text-spruce-mist">
                      {deal.closeDate ? (
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="size-3 text-spruce-400" />
                          {new Date(deal.closeDate).toLocaleDateString()}
                        </span>
                      ) : (
                        "--"
                      )}
                    </td>
                  )}

                  {/* Primary Company */}
                  {shouldShow("company") && (
                    <td className="py-3 px-3 text-spruce-900">
                      {primaryCompany ? (
                        <span className="inline-flex items-center gap-1 line-clamp-1">
                          <Building2 className="size-3 text-spruce-500" />
                          {primaryCompany}
                        </span>
                      ) : (
                        <span className="text-spruce-mist">--</span>
                      )}
                    </td>
                  )}

                  {/* Primary Contact */}
                  {shouldShow("contact") && (
                    <td className="py-3 px-3 text-spruce-900">
                      {primaryContact ? (
                        <span className="line-clamp-1">{primaryContact}</span>
                      ) : (
                        <span className="text-spruce-mist">--</span>
                      )}
                    </td>
                  )}

                  {/* Owner */}
                  {shouldShow("owner") && (
                    <td className="py-3 px-3">
                      {deal.owner ? (
                        <span className="inline-flex items-center gap-1.5 text-spruce-800">
                          <span className="size-5 rounded-full bg-charcoal-mist border border-charcoal-200 text-[10px] font-bold flex items-center justify-center">
                            {deal.owner.firstName?.[0]}
                          </span>
                          <span>{deal.owner.firstName}</span>
                        </span>
                      ) : (
                        <span className="text-spruce-mist">Unassigned</span>
                      )}
                    </td>
                  )}

                  {/* Actions */}
                  <td className="py-3 px-3 text-right">
                    {isArchivedView ? (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isRestoring}
                        onClick={() => restoreDeal(deal.id)}
                        className="h-7 text-[11px] font-semibold text-emerald-700 border-emerald-300 hover:bg-emerald-50 rounded-[2px] gap-1 cursor-pointer"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Restore
                      </Button>
                    ) : (
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Link href={`${ROUTES.DEALS.url}/${deal.id}`}>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0 rounded-[2px] text-spruce-600 hover:text-spruce-900"
                          >
                            <Eye className="size-3.5" />
                          </Button>
                        </Link>

                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 rounded-[2px] text-spruce-600 hover:text-spruce-900"
                            >
                              <MoreHorizontal className="size-3.5" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent
                            align="end"
                            className="bg-pure-white border-charcoal-100 rounded-[2px] text-xs shadow-md"
                          >
                            {!deal.closedLostReason && (
                              <DropdownMenuItem
                                onClick={() => setLostDeal(deal)}
                                className="text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                              >
                                <AlertTriangle className="size-3.5 mr-2" />
                                Mark as Lost
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuItem
                              onClick={() => handleArchive(deal.id)}
                              className="text-rose-600 focus:text-rose-700 focus:bg-rose-50 cursor-pointer"
                            >
                              <Archive className="size-3.5 mr-2" />
                              Archive Deal
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <ClosedLostModal
        open={!!lostDeal}
        dealName={lostDeal?.name}
        isSubmitting={isUpdating}
        onClose={() => setLostDeal(null)}
        onConfirm={handleConfirmLost}
      />

      <ConfirmDialog
        open={!!pendingArchive}
        onOpenChange={(open) => {
          if (!open) setPendingArchive(null);
        }}
        title="Archive deal?"
        description={`${pendingArchive?.name ?? "This deal"} will be moved to Archived. You can restore it anytime from Deals → Archived.`}
        confirmLabel="Archive"
        variant="default"
        isPending={isArchiving}
        onConfirm={() => {
          if (!pendingArchive) return;
          archiveDeal(pendingArchive.id, {
            onSettled: () => setPendingArchive(null),
          });
        }}
      />
    </div>
  );
};
