"use client";

import React, { useState } from "react";
import {
  AdminPaymentItem,
  AdminQueryParams,
  verifyPaymentOrderService,
} from "@/services/admin/admin-service";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import {
  Search,
  CreditCard,
  CheckCircle2,
  XCircle,
  Clock,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Copy,
} from "lucide-react";

interface PaymentsTableProps {
  orders: AdminPaymentItem[];
  total: number;
  page: number;
  totalPages: number;
  isLoading: boolean;
  onParamsChange: (params: Partial<AdminQueryParams>) => void;
  onRefresh: () => void;
}

export const PaymentsTable: React.FC<PaymentsTableProps> = ({
  orders,
  total,
  page,
  totalPages,
  isLoading,
  onParamsChange,
  onRefresh,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [verifyingOrderId, setVerifyingOrderId] = useState<string | null>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onParamsChange({ search: searchTerm, page: 1 });
  };

  const handleStatusFilter = (st: string) => {
    setSelectedStatus(st);
    onParamsChange({ status: st === "ALL" ? undefined : st, page: 1 });
  };

  const handleVerifyOrder = async (orderId: string) => {
    try {
      setVerifyingOrderId(orderId);
      const res = await verifyPaymentOrderService(orderId);
      toast.success(res.message);
      onRefresh();
    } catch {
      toast.error("Failed to verify payment order.");
    } finally {
      setVerifyingOrderId(null);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-pure-white p-3.5 rounded-xl border border-charcoal-200/90 shadow-2xs">
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-spruce-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search by Order ID, UTR, workspace..."
            className="w-full text-xs rounded-lg border border-charcoal-200 pl-9 pr-20 py-2 text-spruce-900 bg-pure-white placeholder:text-spruce-400 focus:outline-none focus:border-spruce-700 focus:ring-1 focus:ring-spruce-700"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 px-2.5 py-1 text-[11px] font-semibold text-spruce-700 bg-charcoal-100 rounded-md hover:bg-charcoal-200 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="flex items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => handleStatusFilter(e.target.value)}
            className="text-xs rounded-lg border border-charcoal-200 bg-pure-white px-2.5 py-2 text-spruce-800 focus:outline-none focus:border-spruce-700"
          >
            <option value="ALL">All Statuses</option>
            <option value="SUCCESS">Successful Orders</option>
            <option value="PENDING">Pending Settlement</option>
            <option value="FAILED">Failed</option>
          </select>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-charcoal-200/90 bg-pure-white shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-charcoal-200/90 bg-charcoal-50/70 text-spruce-600 font-semibold uppercase text-[10.5px] tracking-wider select-none">
                <th className="py-3 px-4">Order ID & Gateway</th>
                <th className="py-3 px-4">Workspace & Payer</th>
                <th className="py-3 px-4">Plan & Cycle</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">UTR Reference</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Created Date</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100 text-spruce-900">
              {isLoading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-spruce-500">
                    <div className="flex items-center justify-center gap-2">
                      <div className="size-4 rounded-full border-2 border-spruce-700 border-t-transparent animate-spin" />
                      Loading payment orders...
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-spruce-500">
                    No payment orders recorded.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-spruce-50/40 transition-colors"
                    >
                      {/* 1. Order ID & Gateway */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="font-mono font-medium text-spruce-950 flex items-center gap-1.5">
                            <span className="truncate max-w-[140px]">{order.orderId}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(order.orderId)}
                              title="Copy order ID"
                              className="text-spruce-400 hover:text-spruce-700"
                            >
                              <Copy className="size-3" />
                            </button>
                          </div>
                          <div className="text-[10.5px] text-spruce-500 font-medium">
                            {order.paymentGateway || "YOUPI_PG"}
                          </div>
                        </div>
                      </td>

                      {/* 2. Workspace & Payer */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="font-semibold text-spruce-950">
                            {order.organizationName}
                          </div>
                          <div className="text-[11px] text-spruce-500">
                            {order.userName} {order.userEmail && `(${order.userEmail})`}
                          </div>
                        </div>
                      </td>

                      {/* 3. Plan & Cycle */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <span className="inline-flex items-center text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                            {order.plan}
                          </span>
                          <div className="text-[10px] text-spruce-500 uppercase">
                            {order.billingCycle}
                          </div>
                        </div>
                      </td>

                      {/* 4. Amount */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-sm text-spruce-950">
                          ₹{order.amountRupees}
                        </div>
                        <div className="text-[10px] text-spruce-400">{order.currency}</div>
                      </td>

                      {/* 5. UTR */}
                      <td className="py-3.5 px-4">
                        {order.utr ? (
                          <div className="font-mono text-xs text-spruce-800 flex items-center gap-1">
                            <span>{order.utr}</span>
                            <button
                              type="button"
                              onClick={() => handleCopy(order.utr!)}
                              title="Copy UTR"
                              className="text-spruce-400 hover:text-spruce-700"
                            >
                              <Copy className="size-3" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[11px] text-spruce-400 italic">None</span>
                        )}
                      </td>

                      {/* 6. Status */}
                      <td className="py-3.5 px-4">
                        {order.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="size-3" />
                            SUCCESS
                          </span>
                        ) : order.status === "PENDING" ? (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                            <Clock className="size-3" />
                            PENDING
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-200">
                            <XCircle className="size-3" />
                            {order.status}
                          </span>
                        )}
                      </td>

                      {/* 7. Created Date */}
                      <td className="py-3.5 px-4 text-spruce-700 text-[11px]">
                        <div>{new Date(order.createdAt).toLocaleDateString()}</div>
                        <div className="text-[10px] text-spruce-400">
                          {new Date(order.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>

                      {/* 8. Actions */}
                      <td className="py-3.5 px-4 text-right">
                        {order.status === "PENDING" && (
                          <Button
                            variant="verdant"
                            size="sm"
                            className="h-7 text-[11px] px-2.5"
                            loading={verifyingOrderId === order.orderId}
                            loadingText="Verifying..."
                            onClick={() => handleVerifyOrder(order.orderId)}
                          >
                            <ShieldCheck className="size-3 mr-1" />
                            Verify & Upgrade
                          </Button>
                        )}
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
            Showing <span className="font-semibold text-spruce-900">{orders.length}</span> of{" "}
            <span className="font-semibold text-spruce-900">{total}</span> total payment orders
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
